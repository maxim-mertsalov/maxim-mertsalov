import { getSiteProfile } from "@/lib/content";
import { ProfileEditor } from "@/features/admin/profile-editor";

export default async function AdminProfilePage() {
  const profile = await getSiteProfile();

  return (
    <div className="mx-auto max-w-5xl">
      <ProfileEditor initialProfile={profile} />
    </div>
  );
}
