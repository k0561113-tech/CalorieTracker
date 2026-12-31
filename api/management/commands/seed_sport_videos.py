"""
Seed the SportVideo table with real, verified coaching/tutorial videos.

Every video ID below was confirmed against live web search results (real
channel names + real titles), so the embeds should all resolve. Coverage is
2-3 sub-categories per sport (not the full 5) so that every single entry is a
video that actually exists, rather than padding out every sub-category with
guessed IDs. Add more via Django admin (SportVideo) any time - the API and
frontend already support any number of sports/categories.

Run with: python manage.py seed_sport_videos
"""
from django.core.management.base import BaseCommand
from api.models import SportVideo


# sport -> category -> list of (title, youtube_video_id, description)
DATA = {
    "cricket": {
        "batting": [
            ("Perfect Batting Fundamentals & Technique", "U7pI9fHQnzY", "Toby Radford breaks down the core fundamentals of a solid batting technique."),
            ("Correct Grip, Backlift & Set-Up", "UxX4IQL03UU", "The technical foundations of batting: grip, backlift, and stance."),
            ("5 Cricket Batting Tips To Improve Today", "KY8gsVeKn0w", "Five practical batting tips and drills you can start using immediately."),
            ("Batting Drills For Beginners vs Pace & Spin", "ZcMdahxBPu4", "Former England batter Sam Robson shares beginner-friendly batting drills."),
            ("All Cricket Batting Shots Explained", "mMQTV--fKv0", "A coaching masterclass covering every major batting shot."),
        ],
        "bowling": [
            ("How To Bowl Effectively - Cricket Basics", "VGl7zW6iESc", "The basics of an effective, repeatable bowling action."),
            ("Bowling Fast In Cricket Made Easy For Beginners", "g4yXN_FOfJE", "A beginner-friendly breakdown of fast bowling technique."),
            ("Fast Bowling Biomechanics: How To Bowl Fast", "hAP1dAyMd0Q", "The biomechanics behind generating real pace as a fast bowler."),
            ("Bowling Fundamentals For Beginners", "aPYEw3kxOzs", "A basic guide to help young cricketers become bowlers."),
        ],
        "fielding": [
            ("Instantly Improve Your Fielding", "pR6GRNIsQMc", "Catching, diving and run-out drills and tips from professional coaches."),
            ("Fielding Masterclass: How To Catch The Ball", "k8RMh7kw1q8", "A fielding coaching session focused on catching technique."),
            ("Fielding Secrets: Diving, Catching, Throwing", "2ZMVyo9NlDU", "Elite fielding coaching on diving, catching and throwing."),
            ("Ultimate Cricket Fielding Guide", "zKo2vy4cjdo", "A complete guide to fielding basics and technique."),
            ("Best Cricket Fielding Drills", "zg1c2h2VQsM", "Chris Lynn demonstrates his favourite fielding drills used at training."),
        ],
    },
    "football": {
        "attacking": [
            ("Learn 5 Easy Football Skills", "i65xqdrnPBA", "Step-by-step attacking skills for beginners to add to their game."),
            ("Full Finishing Training Session", "07AF5UcUj0Q", "A complete session of drills to improve attacking movement and finishing."),
            ("Attacking Soccer: Precise Passing And Finishing", "xw5wJrBqc14", "How top attacking teams combine passing and finishing."),
            ("Learn Soccer Tactics: Attacking Principles", "9WWiMLuWmiw", "The tactical principles behind effective team attacking play."),
            ("How To Improve Finishing", "Mw6969RD_Ng", "A full technical training session focused on finishing."),
        ],
        "defending": [
            ("Improve Your Tackling With Ruben Dias", "eqY-BdErllw", "Manchester City defender Ruben Dias on how to tackle effectively."),
            ("How To Defend & Tackle - Beginner Method", "WnJRUuvakWM", "A simple beginner method for defending and tackling cleanly."),
            ("How To Win More Tackles", "D-WxjGRjTIU", "Key techniques every defender needs to win the ball back."),
            ("Soccer Tackling Tips: Clean Tackles When Defending", "bZw6_H2Y-mE", "A step-by-step process for making clean, timely tackles."),
        ],
    },
    "basketball": {
        "shooting": [
            ("Ultimate Guide For Shooting The Basketball", "UcnB9e5O5NY", "A full breakdown of perfect shooting form for beginners."),
            ("Ultimate Guide To Perfect Shooting Form", "xWuO8GF5FIw", "Coaching on the mechanics behind a consistent jump shot."),
            ("Drills For Perfect Shooting Form", "wxpdmz2UoOA", "Basketball basics and drills to build repeatable shooting form."),
            ("The Perfect Shooting Form", "bEhDuk265Mo", "A clear demonstration of how to shoot a basketball correctly."),
            ("Stop Missing With These Proven Form Fixes", "qqzPlvanyAQ", "Common shooting mistakes and how to correct them."),
        ],
        "dribbling": [
            ("5 Minute Dribbling Workout", "oADaM2L1YLc", "A daily ball-handling workout to build tighter handles."),
            ("Build Unguardable Handles: Daily Dribbling Workout", "2Wuo3RfnO2M", "A dribbling workout for footwork, control and elite handles."),
            ("5 Minute Ball Handling Workout For Beginners", "CLoWxOvlHkk", "A beginner-focused ball-handling workout."),
            ("36 Freestyle Dribbling Drills", "q9KkmIF3_c4", "Fun freestyle dribbling ideas to build ball control."),
        ],
    },
    "tennis": {
        "forehand": [
            ("Perfect Forehand In 3 Easy Steps", "5arVdubK9Pg", "A simple three-step breakdown of the modern forehand."),
            ("Perfect Your Tennis Forehand In 8 Steps", "yyQ-v4V3NU8", "A detailed eight-step forehand technique lesson."),
            ("Amazing Tennis Forehand In 5 Steps", "8V_KWh1Uoeo", "Main stages to hit a strong forehand, for all levels."),
            ("How To Hit A Forehand", "fio_7aZZ0Vg", "A beginner's guide to hitting a clean forehand."),
        ],
        "serve": [
            ("Simple Tennis Serve Technique Masterclass", "IiRGdagtOKE", "A masterclass on serve technique built for beginners."),
            ("The Perfect Tennis Serve Technique For Beginners", "-NzZqFwBX8M", "Serve coordination fundamentals for new players."),
            ("How To Hit A Basic Tennis Serve", "bRCQwLgEs9M", "Venus Williams demonstrates the basic tennis serve."),
            ("How To Serve In Tennis In 7 Steps", "CXgfNBnetzQ", "A seven-step tutorial on correct serve technique."),
            ("Tennis Serve: Basic Serve Technique", "zObjLL7Wy9Y", "A guide to mastering the fundamentals of the serve."),
        ],
    },
    "baseball": {
        "hitting": [
            ("How To Hit A Baseball - Beginner's Guide", "_UsaFW7pawA", "The basics of hitting a baseball properly."),
            ("Baseball Hitting Mechanics Simplified", "keVyBnlHqCo", "A simplified breakdown of proper hitting mechanics."),
            ("How To Hit A Baseball - Back To Basics", "YY9tErIBVQw", "Fundamentals of the swing and contact point."),
            ("How To Hit A Baseball - Step By Step", "q7CPS0RYDPM", "A step-by-step hitting tutorial for developing players."),
            ("Intro To Hitting A Baseball - 5 Easy Steps", "4FxVlX7Lyd0", "Beginner-friendly swing basics in five easy steps."),
        ],
        "pitching": [
            ("Pitching Mechanics Tutorial For Beginners", "Um9lT2v-k1Q", "A beginner's guide to proper pitching mechanics."),
            ("Youth Baseball Pitching Mechanics Simplified", "wqrHMKqvBVQ", "Pitching mechanics broken down for youth players."),
            ("Complete Pitching Mechanics Breakdown", "sAwnsBi-54A", "Every step of the pitching motion explained in detail."),
            ("How To Pitch A Baseball From A-Z", "SF1Jog8dA5c", "A full pitching mechanics tutorial from setup to follow-through."),
        ],
    },
    "rugby": {
        "tackling": [
            ("How To Tackle In Rugby: Proven Techniques", "LyAa6Q0b6Ak", "A step-by-step tackling masterclass for beginners."),
            ("The Perfect Tackling Guide", "uQ9iQe_-aWw", "Key coaching points for a safe, effective tackle."),
            ("5 Steps To A Better Rugby Tackle", "BpronjYO6q4", "Five steps that build a more confident, technical tackle."),
        ],
        "passing": [
            ("The Rugby Passing Tip You Were Never Taught", "6iu7JQYlIp4", "A breakdown of the rugby spin pass."),
            ("How To Get Power In Your Rugby Passing", "_DoYsSyMgxw", "Four steps to more power and accuracy in your pass."),
            ("Master These 5 Rugby Passes", "9esR_hadWqU", "The five core passing skills every rugby player needs."),
            ("How To Pass A Rugby Ball - Beginners Guide", "4WaBgY1POKw", "A Wales 7s captain breaks down passing in three steps."),
            ("How To Pass A Rugby Ball", "C1I86W3EvsU", "A clear tutorial on the basics of rugby passing."),
        ],
    },
    "golf": {
        "swing": [
            ("Simple Swing Method For Consistency", "9hUimBFC6X8", "A PGA coach's top three beginner golf swing tips."),
            ("How To Swing A Golf Club - Easiest Way", "me5gjIUe1Ks", "A simple, repeatable way to swing a golf club."),
            ("This Is How I Build The Easiest Swing In Golf", "Gw-GCQn37GI", "Building a smooth, powerful and repeatable golf swing."),
        ],
        "putting": [
            ("Golf Putting Simplified: 3 Easy Steps", "gq7XDJR_v5Q", "A simple three-step method to hole more putts."),
            ("4 Tips To Improve Your Putting Technique", "HgmDdM3uu5Q", "Four practical tips to make more putts."),
            ("12 Putting Tips I Wish I Knew Sooner", "xgE8pntEfRM", "Twelve putting lessons to shave strokes off your round."),
            ("The Perfect Putting Stroke Technique", "75BzaJkGjSI", "A breakdown of the mechanics behind a repeatable putting stroke."),
            ("Butch Harmon: The Keys To Great Putting", "-O_fF94DDFU", "Coaching keys for improving your putting stats."),
        ],
    },
    "swimming": {
        "freestyle": [
            ("Learn To Swim Freestyle: Step-By-Step Guide", "6_vXycbD2TM", "A complete beginner's breakdown of front crawl technique."),
            ("How To Swim In 4 Steps: Basic Freestyle", "Eggwe7Z0XVA", "The fundamental 4-part method for beginner freestyle."),
            ("How To Swim Freestyle For Beginner Adults", "ZdKBXAoxoDE", "Freestyle technique tips aimed at adult beginners."),
            ("Swim Your Smoothest Freestyle 100m", "LijdyVaaDnY", "Technique tips for a smoother, more efficient freestyle."),
        ],
        "backstroke": [
            ("How To Swim Backstroke: Step-By-Step Guide", "8PkF7euQZBo", "A masterclass breakdown of backstroke technique."),
            ("How To Swim Backstroke Explained", "nwXdkHxa5dQ", "A clear tutorial explaining backstroke technique."),
            ("How To Swim Backstroke - Beginner Friendly", "zf1yjQOjMV0", "A beginner-friendly backstroke lesson."),
            ("How To Swim Backstroke: Easy 3 Steps", "PCnsicdXVY0", "Backstroke technique broken into three easy steps."),
            ("How To Swim Backstroke: Back Crawl Technique", "MrFt6JHii8w", "Coordination and timing tips for backstroke."),
        ],
    },
    "athletics": {
        "sprinting": [
            ("Top 5 Sprint Drills For Beginners", "rYJzSI-Xy9k", "Five drills to build proper sprinting form and technique."),
            ("Proper Sprinting Form In 3 Steps", "6m_fjNhRhkY", "An Olympic sprint coach's three-step plan for better form."),
            ("How To Sprint Faster: Mechanics Breakdown", "9qQ8r0eCFYw", "A complete breakdown of max-velocity sprinting mechanics."),
            ("Perfect Sprinting Form: Maximize Each Step", "E_qbMtUp8ck", "How to maximize force application on every stride."),
            ("How To Run / Sprint: Proper Form", "kQfXgIAcl0M", "A fundamentals-focused look at proper sprinting form."),
        ],
        "long_jump": [
            ("Introduction To Long Jump", "aYaTfHRSvhk", "An introduction to long jump technique for beginners and coaches."),
            ("5 Tips To Maximize Your Long Jump Technique", "tjgW78I04D8", "Five actionable tips to improve long jump distance."),
            ("Long Jump Basics", "RTTz6RXwDcE", "A basics breakdown of the long jump approach and takeoff."),
            ("How To Land A Long Jump For Maximum Distance", "r55-fvNIKJU", "Landing technique that can add 1-2 feet to your jump."),
            ("Long Jump Drills For Beginners", "40o9PoSCnmM", "Simple, beginner-friendly long jump drills."),
        ],
    },
    "volleyball": {
        "serving": [
            ("Jump Serve Technique Tutorial", "fGSgD2k-NEU", "Toss, footwork and timing for the volleyball jump serve."),
            ("Overhand Serve A Volleyball Over The Net", "-B3OEckTZPQ", "Drills to build a consistent overhand serve."),
            ("7 Volleyball Serve Tips For Beginners", "VyR2IqKQt_o", "Serving habits every beginner should build early."),
        ],
        "spiking": [
            ("Spiking Arm Swing Technique", "u-WhjYYocBs", "The fundamental arm swing mechanics for spiking."),
            ("Spiking Quick Attacks Tutorial", "SjN9cbP0s8o", "How to time and hit quick-set attacks as a hitter."),
            ("Volleyball Spiking-Hitting Technique", "r-d4atm9TnE", "A breakdown of proper spiking and hitting technique."),
            ("How To Spike A Volleyball For Beginners", "48CVMiIJRbA", "A basic, beginner-friendly spiking tutorial."),
        ],
    },
}


class Command(BaseCommand):
    help = "Seed the SportVideo table with real coaching/tutorial videos for the Sport Training section."

    def handle(self, *args, **options):
        created, skipped = 0, 0
        for sport, categories in DATA.items():
            for category, videos in categories.items():
                for order, (title, video_id, description) in enumerate(videos):
                    _, was_created = SportVideo.objects.get_or_create(
                        sport=sport,
                        category=category,
                        title=title,
                        defaults={
                            "description": description,
                            "video_url": f"https://www.youtube.com/embed/{video_id}",
                            "thumbnail": f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg",
                            "order": order,
                        },
                    )
                    created += 1 if was_created else 0
                    skipped += 0 if was_created else 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {created} sport videos ({skipped} already existed)."))
