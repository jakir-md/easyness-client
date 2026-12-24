"use client";

import ImageUploader from "@/components/shared/ImageUploader";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { changePassword, updateProfile } from "@/services/auth/profile.service";
import { UserInfo } from "@/types";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function ProfileClient({ user }: { user: UserInfo }) {
  const router = useRouter();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profile, setProfile] = useState({
    name: user.name || "",
    phone: user.phone || "",
    avatarUrl: user.avatarUrl || "",
    shopName: user.shopName || "",
    shopBio: user.shopBio || "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateProfile(profile);
      if (!res.success) {
        toast.error(res.message || "Could not update profile");
        return;
      }
      toast.success("Profile saved successfully");
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const res = await changePassword(passwords);
      if (!res.success) {
        toast.error(res.message || "Could not update password");
        return;
      }
      toast.success("Password updated successfully");
      setPasswords({ currentPassword: "", newPassword: "" });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Account Settings"
        title="My Profile"
        description="Manage your personal information, atelier details, and security credentials."
      >
        <StatusBadge status={user.role} />
      </ManagementPageHeader>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveProfile}
          className="surface-card space-y-5 rounded-2xl p-4 sm:p-6 lg:col-span-7"
        >
          <h2 className="font-editorial text-xl font-semibold text-foreground">
            Personal Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Full Name
              </label>
              <Input
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Phone
              </label>
              <Input
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                placeholder="+88017..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Email (Read-Only)
            </label>
            <Input value={user.email} disabled />
          </div>

          {(user.role === "SELLER" || user.role === "ADMIN") && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Shop / Atelier Name
                </label>
                <Input
                  value={profile.shopName}
                  onChange={(e) =>
                    setProfile({ ...profile, shopName: e.target.value })
                  }
                  placeholder="Atelier Lumiere"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Atelier Bio
                </label>
                <Textarea
                  value={profile.shopBio}
                  onChange={(e) =>
                    setProfile({ ...profile, shopBio: e.target.value })
                  }
                  placeholder="Tell customers about your craft..."
                />
              </div>
            </>
          )}

          <ImageUploader
            folder="avatars"
            label="Profile Avatar"
            multiple={false}
            values={profile.avatarUrl ? [profile.avatarUrl] : []}
            onChange={(urls) =>
              setProfile({ ...profile, avatarUrl: urls[0] || "" })
            }
          />

          <Button type="submit" disabled={savingProfile}>
            {savingProfile ? "Saving..." : "Save Profile Changes"}
          </Button>
        </form>

        <form
          onSubmit={handleSavePassword}
          className="surface-card h-fit space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5"
        >
          <h2 className="font-editorial text-xl font-semibold text-foreground">
            Security &amp; Password
          </h2>
          <p className="text-xs text-muted-foreground">
            Choose a strong password of at least 6 characters.
          </p>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Current Password
            </label>
            <Input
              type="password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              New Password
            </label>
            <Input
              type="password"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
              minLength={6}
              required
            />
          </div>

          <Button
            type="submit"
            variant="outline"
            disabled={savingPassword}
            className="w-full"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
