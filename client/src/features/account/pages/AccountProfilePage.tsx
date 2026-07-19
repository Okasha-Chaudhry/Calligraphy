import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { getApiError } from "@/lib/api/client";
import { useAuthStore } from "@/features/auth/store/authStore";
import { changePassword, updateProfile } from "../api/account.api";

export default function AccountProfilePage() {
  const { user, setSession, accessToken } = useAuthStore();

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);
    setSavingProfile(true);
    try {
      const updated = await updateProfile({ firstName, lastName, phone: phone || undefined });
      if (accessToken) setSession(updated, accessToken);
      setProfileSuccess("Profile updated.");
    } catch (err) {
      setProfileError(getApiError(err)?.message ?? "Couldn't update your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setPasswordSuccess("Password changed.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordError(getApiError(err)?.message ?? "Couldn't change your password.");
    } finally {
      setSavingPassword(false);
    }
  }

  if (!user) return <p className="text-body-sm text-ink-muted">Loading…</p>;

  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <section>
        <h2 className="font-display text-heading-2 text-ink">Profile</h2>
        <form onSubmit={handleProfileSubmit} className="mt-6 space-y-6">
          <FloatingInput label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <FloatingInput label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <FloatingInput label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <p className="text-body-sm text-ink-muted">{user.email}</p>

          {profileError && <p className="text-body-sm text-danger">{profileError}</p>}
          {profileSuccess && <p className="text-body-sm text-success">{profileSuccess}</p>}

          <Button type="submit" variant="gold" disabled={savingProfile}>
            {savingProfile ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </section>

      <section>
        <h2 className="font-display text-heading-2 text-ink">Change password</h2>
        <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-6">
          <FloatingInput
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <FloatingInput
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          {passwordError && <p className="text-body-sm text-danger">{passwordError}</p>}
          {passwordSuccess && <p className="text-body-sm text-success">{passwordSuccess}</p>}

          <Button type="submit" variant="outline" disabled={savingPassword}>
            {savingPassword ? "Saving…" : "Change password"}
          </Button>
        </form>
      </section>
    </div>
  );
}
