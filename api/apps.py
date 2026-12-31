import subprocess
import sys
import os
import threading
from django.apps import AppConfig


class ApiConfig(AppConfig):
    name = 'api'

    def ready(self):
        """
        Auto-start the Node.js Nodemailer email server when Django starts.
        Runs only once (not in the Django auto-reloader child process).
        The subprocess is launched as a daemon so it dies when Django exits.
        """
        # Django's autoreloader forks twice — only run in the real server worker process.
        # RUN_MAIN is set to 'true' in the reloader child; ignore the watcher parent.
        if os.environ.get('RUN_MAIN') != 'true':
            return

        def _start_email_server():
            project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            email_server_path = os.path.join(project_root, 'email-server.js')

            if not os.path.exists(email_server_path):
                print('[NutriLife] email-server.js not found — skipping email server startup.')
                return

            node_exe = 'node'
            try:
                # Check node is available
                subprocess.run(
                    [node_exe, '--version'],
                    capture_output=True, check=True
                )
            except (subprocess.CalledProcessError, FileNotFoundError):
                print('[NutriLife] Node.js not found in PATH — email server will not start.')
                return

            try:
                # Force UTF-8 decoding and replace invalid bytes to avoid
                # UnicodeDecodeError on Windows consoles that use cp1252.
                proc = subprocess.Popen(
                    [node_exe, email_server_path],
                    cwd=project_root,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    encoding='utf-8',
                    errors='replace',
                )
                print(f'[NutriLife] ✅  Email server started (pid {proc.pid}) → http://localhost:3001')

                # Stream its output to Django's console in a background thread
                def _stream():
                    for line in proc.stdout:
                        line = line.rstrip()
                        if line:
                            print(f'[email-server] {line}')

                t = threading.Thread(target=_stream, daemon=True)
                t.start()

            except Exception as e:
                print(f'[NutriLife] Could not start email server: {e}')

        # Run in a thread so it doesn't block Django's startup
        t = threading.Thread(target=_start_email_server, daemon=True)
        t.start()
