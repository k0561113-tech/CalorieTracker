import { motion } from "framer-motion";
import { Clock, Edit, User, Ruler, Weight, Activity, Target, Zap } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

/** Returns a WhatsApp-style colour for the initials avatar based on the name. */
function nameToColor(name = "") {
  const palette = [
    "#25D366", "#128C7E", "#075E54", "#34B7F1",
    "#7B68EE", "#FF6B6B", "#FFA07A", "#20B2AA",
    "#9370DB", "#3CB371",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

/** Initials from a display name — up to 2 characters, WhatsApp style. */
function nameToInitials(name = "") {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0]?.[0] ?? "U").toUpperCase();
}

/** Resolves the avatar URL: absolute external → use as-is; relative Django media path → prepend origin. */
function resolveAvatarUrl(src) {
  if (!src) return null;
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  return `http://localhost:8000${src.startsWith("/") ? "" : "/"}${src}`;
}

/** WhatsApp-style default avatar with coloured background + initials, falls back to real photo. */
export function UserAvatar({ name = "", src, size = "h-16 w-16", textSize = "text-xl" }) {
  const resolved = resolveAvatarUrl(src);
  const initials = nameToInitials(name);
  const bg = nameToColor(name);

  return (
    <Avatar className={`${size} border-2 border-white shadow-sm shrink-0`}>
      {resolved && <AvatarImage src={resolved} alt={name} className="object-cover" />}
      <AvatarFallback
        style={{ backgroundColor: bg }}
        className={`${textSize} font-extrabold text-white select-none`}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

const InfoItem = ({
  label,
  value,
  icon: Icon
}) => <div className="bg-background/50 border border-border/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm hover:bg-background transition-colors group">
        {Icon && <Icon className="w-4 h-4 text-primary/60 mb-2 group-hover:text-primary transition-colors" />}
        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{label}</span>
        <span className="font-extrabold text-sm text-card-foreground capitalize">{value}</span>
    </div>;

export const ProfileCard = ({
  clientName,
  email,
  memberSince,
  age,
  height,
  weight,
  activityLevel,
  goal,
  dailyCalories,
  avatarSrc,
  onUpdateProfile
}) => {
  return <motion.div initial={{
    opacity: 0,
    y: 20
  }} animate={{
    opacity: 1,
    y: 0
  }} transition={{
    duration: 0.5
  }} whileHover={{
    scale: 1.02,
    transition: {
      duration: 0.2
    }
  }} className="h-full">
            <Card className="w-full h-full flex flex-col rounded-[2rem] shadow-sm border border-border/50 overflow-hidden">
                <CardHeader className="p-6 bg-gradient-to-b from-primary/10 to-transparent">
                    <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-4">
                            <UserAvatar name={clientName} src={avatarSrc} />
                            <div className="flex flex-col">
                                <p className="font-bold text-xl text-foreground capitalize">
                                    {clientName}
                                </p>
                                <span className="text-sm font-medium text-muted-foreground">{email}</span>
                                {memberSince && <div className="flex items-center gap-1.5 text-muted-foreground/70 mt-1">
                                        <Clock className="h-3 w-3" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider">Member since {memberSince}</span>
                                    </div>}
                            </div>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-6 flex-1 bg-secondary/5 mb-2">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <InfoItem label="Age" value={`${age} yrs`} icon={User} />
                        <InfoItem label="Height" value={`${height} cm`} icon={Ruler} />
                        <InfoItem label="Weight" value={`${weight} kg`} icon={Weight} />
                        <InfoItem label="Activity" value={activityLevel} icon={Activity} />
                        <InfoItem label="Goal" value={goal.replace('_', ' ')} icon={Target} />
                        <InfoItem label="Budget" value={`${dailyCalories} cal`} icon={Zap} />
                    </div>
                </CardContent>

                <CardFooter className="p-6 bg-card border-t border-border/50">
                    <Button className="w-full font-bold shadow-md shadow-primary/20 rounded-xl" onClick={onUpdateProfile}>
                        <Edit className="w-4 h-4 mr-2" /> Edit Profile Details
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>;
};
