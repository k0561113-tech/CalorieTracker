import { useState, useEffect } from "react";
import { Loader2, CheckCircle2, AlertCircle, Camera, KeyRound } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/profile-card";

// Same patterns enforced server-side - kept in sync so users get instant feedback.
const AGE_REGEX = /^(?:[1-9]|[1-9][0-9]|100)$/; // 1-100
const WEIGHT_REGEX = /^(?:2[0-9]|[3-9][0-9]|1[0-9]{2}|2[0-4][0-9]|250)(?:\.[0-9]+)?$/; // 20-250 kg

const GOALS = [
  { value: "lose", label: "Lose Weight" },
  { value: "maintain", label: "Maintain" },
  { value: "gain", label: "Gain Weight" },
  { value: "muscle_gain", label: "Build Muscle" },
];
const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary" },
  { value: "light", label: "Light" },
  { value: "moderate", label: "Moderate" },
  { value: "active", label: "Active" },
  { value: "very_active", label: "Very Active" },
];

/**
 * Edit Profile modal. Pre-fills from the user/profile passed in, PATCHes
 * name/email + body-metric fields via POST /api/v1/user/profile, and hands
 * the merged response back to the parent so the rest of the page updates
 * immediately without a full refetch.
 */
export function EditProfileModal({ open, onOpenChange, user, profile, onSaved }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    height: "",
    weight: "",
    goal: "maintain",
    activity_level: "moderate",
  });
  const [status, setStatus] = useState("idle"); // idle | saving | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [pictureFile, setPictureFile] = useState(null);
  const [pictureError, setPictureError] = useState("");
  const [pictureName, setPictureName] = useState("");

  // -- Change password (separate, self-contained mini-form) --
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [pwStatus, setPwStatus] = useState("idle");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    if (open) {
      setForm({
        name: user?.name || "",
        email: user?.email || "",
        age: profile?.age ?? "",
        height: profile?.height ?? "",
        weight: profile?.weight ?? "",
        goal: profile?.goal || "maintain",
        activity_level: profile?.activity_level || "moderate",
      });
      setStatus("idle");
      setErrorMsg("");
      setFieldErrors({});
      setPictureFile(null);
      setPictureError("");
      setPictureName("");
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
      setPwStatus("idle");
      setPwError("");
    }
  }, [open, user, profile]);

  const handlePictureChange = (e) => {
    const file = e.target.files?.[0];
    setPictureError("");
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setPictureError("Only JPEG and PNG images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPictureError("Image must be 2MB or smaller.");
      e.target.value = "";
      return;
    }
    setPictureFile(file);
    setPictureName(file.name);
  };

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setFieldErrors({});

    // Client-side regex validation (mirrors the server-side rules).
    const errs = {};
    if (form.age !== "" && !AGE_REGEX.test(String(form.age).trim())) {
      errs.age = "Age must be a whole number between 1 and 100.";
    }
    if (form.weight !== "" && !WEIGHT_REGEX.test(String(form.weight).trim())) {
      errs.weight = "Weight must be a number between 20 and 250 kg.";
    }
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      setStatus("error");
      setErrorMsg("Please fix the highlighted fields.");
      return;
    }

    setStatus("saving");
    const token = localStorage.getItem("token");
    try {
      let res;
      if (pictureFile) {
        const fd = new FormData();
        fd.append("name", form.name);
        fd.append("email", form.email);
        if (form.age !== "") fd.append("age", form.age);
        if (form.height !== "") fd.append("height", form.height);
        if (form.weight !== "") fd.append("weight", form.weight);
        fd.append("goal", form.goal);
        fd.append("activity_level", form.activity_level);
        fd.append("profile_picture", pictureFile);
        res = await fetch("http://localhost:8000/api/v1/user/profile", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }, // no Content-Type - browser sets multipart boundary
          body: fd,
        });
      } else {
        res = await fetch("http://localhost:8000/api/v1/user/profile", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            age: form.age === "" ? undefined : form.age,
            height: form.height === "" ? undefined : Number(form.height),
            weight: form.weight === "" ? undefined : form.weight,
            goal: form.goal,
            activity_level: form.activity_level,
          }),
        });
      }
      const data = await res.json();
      if (!res.ok) {
        const firstError = typeof data === "object" ? Object.values(data)[0] : null;
        throw new Error(Array.isArray(firstError) ? firstError[0] : data.detail || "Failed to update profile");
      }
      setStatus("success");
      onSaved?.(data);
      setTimeout(() => onOpenChange(false), 900);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError("");
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwStatus("error");
      setPwError("New password and confirmation do not match.");
      return;
    }
    if (pwForm.new_password.length < 8 || !/[A-Z]/.test(pwForm.new_password) || !/\d/.test(pwForm.new_password)) {
      setPwStatus("error");
      setPwError("New password needs 8+ characters, one uppercase letter, and one number.");
      return;
    }
    setPwStatus("saving");
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:8000/api/v1/user/change-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstError = typeof data === "object" ? Object.values(data)[0] : null;
        throw new Error(Array.isArray(firstError) ? firstError[0] : data.detail || "Failed to change password");
      }
      setPwStatus("success");
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setPwStatus("error");
      setPwError(err.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => status !== "saving" && onOpenChange(v)}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black">Edit Profile</DialogTitle>
          <DialogDescription>Update your details. This updates your profile everywhere in the app.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Profile Picture</Label>
              <div className="flex items-center gap-4">
                {/* Live preview: new file → object URL, existing → backend URL, none → initials */}
                <UserAvatar
                  name={form.name || user?.name || ""}
                  src={pictureFile ? URL.createObjectURL(pictureFile) : (profile?.profile_picture || null)}
                  size="h-14 w-14"
                  textSize="text-lg"
                />
                <label className="flex-1 flex items-center gap-3 border border-dashed border-input rounded-lg px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors">
                  <Camera className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm text-muted-foreground truncate">{pictureName || "Upload JPEG or PNG (max 2MB)"}</span>
                  <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handlePictureChange} />
                </label>
              </div>
              {pictureError && <p className="text-xs text-destructive mt-1">{pictureError}</p>}
            </div>
            <div>
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Name</Label>
              <Input value={form.name} onChange={handleChange("name")} placeholder="Your name" required />
            </div>
            <div>
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Email</Label>
              <Input type="email" value={form.email} onChange={handleChange("email")} placeholder="you@example.com" required />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Age</Label>
                <Input type="number" min="1" max="100" value={form.age} onChange={handleChange("age")} />
                {fieldErrors.age && <p className="text-[11px] text-destructive mt-1">{fieldErrors.age}</p>}
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Height (cm)</Label>
                <Input type="number" min="1" value={form.height} onChange={handleChange("height")} />
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Weight (kg)</Label>
                <Input type="number" min="20" max="250" step="0.1" value={form.weight} onChange={handleChange("weight")} />
                {fieldErrors.weight && <p className="text-[11px] text-destructive mt-1">{fieldErrors.weight}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Goal</Label>
                <select
                  value={form.goal}
                  onChange={handleChange("goal")}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {GOALS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Activity Level</Label>
                <select
                  value={form.activity_level}
                  onChange={handleChange("activity_level")}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {ACTIVITY_LEVELS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {status === "error" && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}
          {status === "success" && (
            <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-500/10 rounded-lg px-3 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Profile updated!
            </div>
          )}

          <Button type="submit" disabled={status === "saving"} className="w-full font-bold rounded-xl py-6">
            {status === "saving" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
          </Button>
        </form>

        <div className="border-t border-border mt-6 pt-6">
          <div className="flex items-center gap-2 mb-3">
            <KeyRound className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Change Password</h3>
          </div>
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <Input
              type="password"
              placeholder="Current password"
              value={pwForm.current_password}
              onChange={(e) => setPwForm((f) => ({ ...f, current_password: e.target.value }))}
              required
            />
            <Input
              type="password"
              placeholder="New password (8+ chars, 1 uppercase, 1 number)"
              value={pwForm.new_password}
              onChange={(e) => setPwForm((f) => ({ ...f, new_password: e.target.value }))}
              required
            />
            <Input
              type="password"
              placeholder="Confirm new password"
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm((f) => ({ ...f, confirm_password: e.target.value }))}
              required
            />
            {pwStatus === "error" && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {pwError}
              </div>
            )}
            {pwStatus === "success" && (
              <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-500/10 rounded-lg px-3 py-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Password updated successfully!
              </div>
            )}
            <Button type="submit" variant="outline" disabled={pwStatus === "saving"} className="w-full font-bold rounded-xl">
              {pwStatus === "saving" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Password"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
