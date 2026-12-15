import React, { useEffect, useState } from "react";
import {
  User,
  MapPin,
  Users,
  UserPlus,
  UserCheck,
  Camera,
  Save,
  Search,
  RefreshCw,
  Edit3
} from "lucide-react";

import { supabase } from "./supabase";
import "./style.css";

export default function Profile({ session, lang = "en" }) {
  const userId = session?.user?.id;
  const isKhmer = lang === "km";

  const [profile, setProfile] = useState(null);
  const [people, setPeople] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [editing, setEditing] = useState(false);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    location: "",
    user_type: ""
  });

  const txt = {
    profile: isKhmer ? "ប្រវត្តិរូបរបស់ខ្ញុំ" : "My Profile",
    discover: isKhmer ? "ស្វែងរកអ្នកប្រើប្រាស់" : "Discover People",
    edit: isKhmer ? "កែប្រវត្តិរូប" : "Edit Profile",
    save: isKhmer ? "រក្សាទុក" : "Save Changes",
    cancel: isKhmer ? "បោះបង់" : "Cancel",
    name: isKhmer ? "ឈ្មោះ" : "Display Name",
    bio: isKhmer ? "អំពីខ្ញុំ" : "About Me",
    location: isKhmer ? "ទីតាំង" : "Location",
    role: isKhmer ? "ប្រភេទអ្នកប្រើប្រាស់" : "Professional Role",
    followers: isKhmer ? "អ្នកតាមដាន" : "Followers",
    following: isKhmer ? "កំពុងតាមដាន" : "Following",
    follow: isKhmer ? "តាមដាន" : "Follow",
    unfollow: isKhmer ? "ឈប់តាមដាន" : "Following",
    search: isKhmer ? "ស្វែងរកមនុស្ស..." : "Search people...",
    empty: isKhmer ? "មិនទាន់មានអ្នកប្រើប្រាស់ទេ" : "No people found",
    loading: isKhmer ? "កំពុងផ្ទុក..." : "Loading...",
    professional: isKhmer ? "អ្នកជំនាញ" : "Professional",
    student: isKhmer ? "និស្សិត" : "Student",
    employer: isKhmer ? "និយោជក" : "Employer",
    jobseeker: isKhmer ? "អ្នកស្វែងរកការងារ" : "Job Seeker",
    changeCover: isKhmer ? "ប្ដូរ Cover" : "Change Cover"
  };

  // LOAD PROFILE AND NETWORK DATA
  const loadData = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: myProfile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Profile loading error:", error.message);
      setLoading(false);
      return;
    }

    const currentProfile = myProfile || {
      id: userId,
      display_name:
        session.user.user_metadata?.full_name ||
        session.user.user_metadata?.name ||
        session.user.email?.split("@")[0] ||
        "",
      bio: "",
      location: "",
      user_type: "",
      avatar_url: "",
      cover_url: ""
    };

    setProfile(currentProfile);

    setForm({
      display_name: currentProfile.display_name || "",
      bio: currentProfile.bio || "",
      location: currentProfile.location || "",
      user_type: currentProfile.user_type || ""
    });

    const [
      followingResult,
      followersResult,
      followingCountResult,
      peopleResult
    ] = await Promise.all([
      supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", userId),

      supabase
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("following_id", userId),

      supabase
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("follower_id", userId),

      supabase
        .from("profiles")
        .select("id,display_name,avatar_url,bio,location,user_type")
        .neq("id", userId)
        .order("created_at", { ascending: false })
        .limit(50)
    ]);

    if (followingResult.error) {
      console.error(followingResult.error.message);
    }

    if (peopleResult.error) {
      console.error(peopleResult.error.message);
    }

    setFollowing(
      (followingResult.data || []).map(row => row.following_id)
    );

    setFollowersCount(followersResult.count || 0);
    setFollowingCount(followingCountResult.count || 0);
    setPeople(peopleResult.data || []);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  // SAVE PROFILE
  const saveProfile = async () => {
    if (!form.display_name.trim()) {
      alert(
        isKhmer
          ? "សូមបញ្ចូលឈ្មោះរបស់អ្នក"
          : "Please enter your name"
      );
      return;
    }

    if (!userId) return;

    setSaving(true);

    const { data, error } = await supabase
      .from("profiles")
      .update({
        display_name: form.display_name.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
        user_type: form.user_type,
        updated_at: new Date().toISOString()
      })
      .eq("id", userId)
      .select()
      .maybeSingle();

    if (error) {
      alert(error.message);
    } else if (!data) {
      alert(
        isKhmer
          ? "រកមិនឃើញប្រវត្តិរូបក្នុង Database ទេ។"
          : "Profile record not found."
      );
    } else {
      setProfile(prev => ({ ...prev, ...data }));
      setEditing(false);

      alert(
        isKhmer
          ? "រក្សាទុកបានជោគជ័យ!"
          : "Profile updated successfully!"
      );
    }

    setSaving(false);
  };

  // UPLOAD PROFILE PHOTO
  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    const extension = file.name.split(".").pop() || "jpg";

    const filePath = `avatars/${userId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("community-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false
      });

    if (uploadError) {
      alert(uploadError.message);
      setUploading(false);
      event.target.value = "";
      return;
    }

    const { data: publicData } = supabase.storage
      .from("community-media")
      .getPublicUrl(filePath);

    const avatarUrl = publicData.publicUrl;

    const { data, error } = await supabase
      .from("profiles")
      .update({
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString()
      })
      .eq("id", userId)
      .select()
      .maybeSingle();

    if (error) {
      alert(error.message);
    } else if (!data) {
      alert("Profile record not found.");
    } else {
      setProfile(prev => ({ ...prev, ...data }));

      alert(
        isKhmer
          ? "ប្ដូររូប Profile បានជោគជ័យ!"
          : "Profile photo updated!"
      );
    }

    setUploading(false);
    event.target.value = "";
  };

  // UPLOAD COVER PHOTO
  const uploadCover = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Cover image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setUploadingCover(true);

    const extension = file.name.split(".").pop() || "jpg";

    const filePath = `covers/${userId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("community-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false
      });

    if (uploadError) {
      alert(uploadError.message);
      setUploadingCover(false);
      event.target.value = "";
      return;
    }

    const { data: publicData } = supabase.storage
      .from("community-media")
      .getPublicUrl(filePath);

    const coverUrl = publicData.publicUrl;

    const { data, error } = await supabase
      .from("profiles")
      .update({
        cover_url: coverUrl,
        updated_at: new Date().toISOString()
      })
      .eq("id", userId)
      .select()
      .maybeSingle();

    if (error) {
      alert(error.message);
    } else if (!data) {
      alert("Profile record not found.");
    } else {
      setProfile(prev => ({ ...prev, ...data }));

      alert(
        isKhmer
          ? "ប្ដូររូប Cover បានជោគជ័យ!"
          : "Cover photo updated successfully!"
      );
    }

    setUploadingCover(false);
    event.target.value = "";
  };

  // FOLLOW / UNFOLLOW
  const toggleFollow = async (targetId) => {
    const isFollowing = following.includes(targetId);

    if (isFollowing) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", userId)
        .eq("following_id", targetId);

      if (error) {
        alert(error.message);
        return;
      }

      setFollowing(prev =>
        prev.filter(id => id !== targetId)
      );

      setFollowingCount(prev => Math.max(0, prev - 1));

    } else {
      const { error } = await supabase
        .from("follows")
        .insert({
          follower_id: userId,
          following_id: targetId
        });

      if (error) {
        alert(error.message);
        return;
      }

      setFollowing(prev => [...prev, targetId]);
      setFollowingCount(prev => prev + 1);
    }
  };

  // SEARCH PEOPLE
  const filteredPeople = people.filter(person =>
    (person.display_name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="profile-loading">
        <RefreshCw size={22} />
        <p>{txt.loading}</p>
      </div>
    );
  }

  return (
    <div className="profile-page">

      {/* PROFILE TABS */}

      <div className="profile-tabs">
        <button className="profile-tab active">
          <User size={17} />
          {txt.profile}
        </button>

        <button
          className="profile-tab"
          onClick={() =>
            document.getElementById("discover-people")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          <Users size={17} />
          {txt.discover}
        </button>
      </div>

      {/* MY PROFILE */}

      <section className="profile-card">

        {/* COVER PHOTO */}

        <div
          className="profile-cover"
          style={
            profile?.cover_url
              ? {
                  backgroundImage: `url("${profile.cover_url}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center"
                }
              : {}
          }
        >
          <label className="cover-upload-btn">
            <Camera size={16} />

            {uploadingCover
              ? txt.loading
              : txt.changeCover}

            <input
              type="file"
              accept="image/*"
              onChange={uploadCover}
              disabled={uploadingCover}
            />
          </label>
        </div>

        {/* PROFILE INFORMATION */}

        <div className="profile-main">

          <div className="profile-avatar-wrap">

            <div className="profile-avatar">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Profile"
                />
              ) : (
                <User size={42} />
              )}
            </div>

            <label className="avatar-upload">
              <Camera size={15} />

              <input
                type="file"
                accept="image/*"
                onChange={uploadAvatar}
                disabled={uploading}
              />
            </label>

          </div>

          <div className="profile-identity">

            <h2>
              {profile?.display_name || "Workspace User"}
            </h2>

            <p>
              {profile?.user_type || txt.professional}
            </p>

            {profile?.location && (
              <span>
                <MapPin size={14} />
                {profile.location}
              </span>
            )}

          </div>

          <button
            className="profile-edit-btn"
            onClick={() => setEditing(!editing)}
          >
            <Edit3 size={15} />
            {txt.edit}
          </button>

        </div>

        {uploading && (
          <p className="profile-status">
            {txt.loading}
          </p>
        )}

        {/* PROFILE STATS */}

        <div className="profile-stats">

          <div>
            <strong>{followersCount}</strong>
            <span>{txt.followers}</span>
          </div>

          <div>
            <strong>{followingCount}</strong>
            <span>{txt.following}</span>
          </div>

        </div>

        {/* BIO */}

        <div className="profile-bio">
          {profile?.bio || (
            <span className="profile-muted">
              {isKhmer
                ? "បន្ថែមព័ត៌មានអំពីខ្លួនអ្នក..."
                : "Add a short introduction about yourself..."}
            </span>
          )}
        </div>

        {/* EDIT PROFILE FORM */}

        {editing && (
          <div className="profile-edit-form">

            <label>
              {txt.name}

              <input
                value={form.display_name}
                onChange={e =>
                  setForm({
                    ...form,
                    display_name: e.target.value
                  })
                }
                maxLength={80}
              />
            </label>

            <label>
              {txt.bio}

              <textarea
                value={form.bio}
                onChange={e =>
                  setForm({
                    ...form,
                    bio: e.target.value
                  })
                }
                maxLength={300}
                rows={4}
              />
            </label>

            <label>
              {txt.location}

              <input
                value={form.location}
                onChange={e =>
                  setForm({
                    ...form,
                    location: e.target.value
                  })
                }
                maxLength={100}
              />
            </label>

            <label>
              {txt.role}

              <select
                value={form.user_type}
                onChange={e =>
                  setForm({
                    ...form,
                    user_type: e.target.value
                  })
                }
              >
                <option value="">
                  {txt.professional}
                </option>

                <option value="Professional">
                  {txt.professional}
                </option>

                <option value="Student">
                  {txt.student}
                </option>

                <option value="Employer">
                  {txt.employer}
                </option>

                <option value="Job Seeker">
                  {txt.jobseeker}
                </option>
              </select>
            </label>

            <div className="profile-form-actions">

              <button
                className="profile-save-btn"
                onClick={saveProfile}
                disabled={saving}
              >
                <Save size={15} />
                {saving ? txt.loading : txt.save}
              </button>

              <button
                className="profile-cancel-btn"
                onClick={() => setEditing(false)}
              >
                {txt.cancel}
              </button>

            </div>

          </div>
        )}

      </section>

      {/* DISCOVER PEOPLE */}

      <section
        className="discover-section"
        id="discover-people"
      >

        <div className="discover-heading">

          <div>
            <div className="eyebrow">
              WORKSPACE NETWORK
            </div>

            <h2>{txt.discover}</h2>
          </div>

          <button
            className="profile-refresh-btn"
            onClick={loadData}
          >
            <RefreshCw size={16} />
          </button>

        </div>

        {/* SEARCH */}

        <div className="people-search">
          <Search size={17} />

          <input
            placeholder={txt.search}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* PEOPLE LIST */}

        <div className="people-grid">

          {filteredPeople.length === 0 ? (
            <div className="people-empty">
              {txt.empty}
            </div>
          ) : (

            filteredPeople.map(person => {
              const isFollowing = following.includes(person.id);

              return (
                <article
                  className="person-card"
                  key={person.id}
                >

                  <div className="person-avatar">
                    {person.avatar_url ? (
                      <img
                        src={person.avatar_url}
                        alt={person.display_name || "User"}
                      />
                    ) : (
                      <User size={30} />
                    )}
                  </div>

                  <h3>
                    {person.display_name || "Workspace User"}
                  </h3>

                  <p>
                    {person.user_type || txt.professional}
                  </p>

                  {person.location && (
                    <span className="person-location">
                      <MapPin size={12} />
                      {person.location}
                    </span>
                  )}

                  <button
                    className={`follow-btn ${
                      isFollowing ? "following" : ""
                    }`}
                    onClick={() => toggleFollow(person.id)}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck size={15} />
                        {txt.unfollow}
                      </>
                    ) : (
                      <>
                        <UserPlus size={15} />
                        {txt.follow}
                      </>
                    )}
                  </button>

                </article>
              );
            })

          )}

        </div>

      </section>

    </div>
  );
}
