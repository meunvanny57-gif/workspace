import React, { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";
import {
  Send,
  Heart,
  MessageCircle,
  RefreshCw,
  User,
  Image,
  Video,
  X,
  Loader2,
  MoreHorizontal,
  Edit3,
  Trash2,
  Copy,
  Check,
  Clock
} from "lucide-react";

const BUCKET = "community-media";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MEDIA_MAX_HEIGHT = 280;

export default function Community({ session, lang = "en" }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const [commentText, setCommentText] = useState({});
  const [openComments, setOpenComments] = useState({});

  const [activeMenu, setActiveMenu] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingPost, setDeletingPost] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [copiedPost, setCopiedPost] = useState(null);

  const fileInput = useRef(null);

  const user = session?.user;
  const kh = lang === "km";

  const t = {
    community: kh ? "សហគមន៍ WORKSPACE" : "WORKSPACE Community",
    subtitle: kh
      ? "ចែករំលែកគំនិត រូបភាព និងវីដេអូរបស់អ្នក។"
      : "Share your ideas, photos and videos.",
    create: kh ? "បង្កើត Post ថ្មី" : "Create a post",
    placeholder: kh
      ? "តើអ្នកចង់ចែករំលែកអ្វី?"
      : "What would you like to share?",
    photo: kh ? "រូបភាព" : "Photo",
    video: kh ? "វីដេអូ" : "Video",
    post: kh ? "បង្ហោះ" : "Post",
    uploading: kh ? "កំពុងបង្ហោះ..." : "Uploading...",
    latest: kh ? "ព័ត៌មានថ្មីៗ" : "Latest posts",
    refresh: kh ? "ផ្ទុកឡើងវិញ" : "Refresh",
    noPosts: kh
      ? "មិនទាន់មាន Post ទេ។ សូមបង្កើត Post ដំបូង!"
      : "No posts yet. Be the first to share!",
    edit: kh ? "កែប្រែ Post" : "Edit Post",
    delete: kh ? "លុប Post" : "Delete Post",
    copy: kh ? "ចម្លង Link" : "Copy Link",
    cancel: kh ? "បោះបង់" : "Cancel",
    save: kh ? "រក្សាទុក" : "Save Changes",
    saving: kh ? "កំពុងរក្សាទុក..." : "Saving...",
    confirmDelete: kh
      ? "តើអ្នកប្រាកដថាចង់លុប Post នេះមែនទេ?"
      : "Are you sure you want to delete this post?",
    deleteWarning: kh
      ? "Post នេះនឹងត្រូវលុបជាអចិន្ត្រៃយ៍។"
      : "This post will be permanently deleted.",
    confirm: kh ? "បាទ/ចាស លុប" : "Yes, Delete",
    deleting: kh ? "កំពុងលុប..." : "Deleting...",
    edited: kh ? "បានកែប្រែ" : "Edited",
    copied: kh ? "បានចម្លង Link!" : "Link copied!",
    emptyEdit: kh
      ? "សូមបញ្ចូលអត្ថបទ Post។"
      : "Please enter post content.",
    editSuccess: kh
      ? "កែប្រែ Post បានជោគជ័យ!"
      : "Post updated successfully!",
    deleteSuccess: kh
      ? "លុប Post បានជោគជ័យ!"
      : "Post deleted successfully!",
    loadError: kh
      ? "មិនអាចផ្ទុក Post បានទេ។"
      : "Unable to load posts."
  };

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e5eaf1",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    color: "#172b4d"
  };

  const buttonStyle = {
    border: "none",
    background: "#edf4ff",
    color: "#174c91",
    padding: "10px 14px",
    borderRadius: 10,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    cursor: "pointer",
    fontFamily: "inherit"
  };

  // GOOGLE PROFILE

  const getGoogleProfile = () => {
    const metadata = user?.user_metadata || {};

    const name =
      metadata.full_name ||
      metadata.name ||
      metadata.display_name ||
      metadata.given_name ||
      user?.email?.split("@")[0] ||
      "WORKSPACE Member";

    const avatar =
      metadata.avatar_url ||
      metadata.picture ||
      metadata.photo_url ||
      null;

    return { name, avatar };
  };

  // SYNC PROFILE

  const syncProfile = async () => {
    if (!user) return;

    const googleProfile = getGoogleProfile();

    const { data: profile, error: readError } =
      await supabase
        .from("profiles")
        .select("id, display_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

    if (readError) {
      console.error("Profile read error:", readError);
      return;
    }

    if (!profile) return;

    const updates = {};

    const currentName = (profile.display_name || "")
      .trim()
      .toLowerCase();

    if (
      !currentName ||
      currentName === "new member" ||
      currentName === "new user"
    ) {
      updates.display_name = googleProfile.name;
    }

    if (!profile.avatar_url && googleProfile.avatar) {
      updates.avatar_url = googleProfile.avatar;
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", user.id);

      if (error) console.error(error);
    }
  };

  // LOAD POSTS

  const loadPosts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      alert(error.message || t.loadError);
      setLoading(false);
      return;
    }

    const userIds = [
      ...new Set((data || []).map(post => post.user_id))
    ];

    const postIds = (data || []).map(post => post.id);

    let profiles = [];
    let likes = [];
    let comments = [];

    if (userIds.length) {
      const result = await supabase
        .from("profiles")
        .select("id, display_name, avatar_url")
        .in("id", userIds);

      profiles = result.data || [];
    }

    if (postIds.length) {
      const [likeResult, commentResult] = await Promise.all([
        supabase
          .from("likes")
          .select("*")
          .in("post_id", postIds),

        supabase
          .from("comments")
          .select("*")
          .in("post_id", postIds)
          .order("created_at", { ascending: true })
      ]);

      likes = likeResult.data || [];
      comments = commentResult.data || [];
    }

    const profileMap = Object.fromEntries(
      profiles.map(profile => [profile.id, profile])
    );

    const googleProfile = getGoogleProfile();

    const enriched = (data || []).map(post => {
      const profile = profileMap[post.user_id];

      let displayName =
        profile?.display_name || "WORKSPACE Member";

      let avatarUrl = profile?.avatar_url || null;

      if (post.user_id === user?.id) {
        if (
          !displayName ||
          displayName.trim().toLowerCase() === "new member" ||
          displayName.trim().toLowerCase() === "new user"
        ) {
          displayName = googleProfile.name;
        }

        if (!avatarUrl) {
          avatarUrl = googleProfile.avatar;
        }
      }

      return {
        ...post,
        profile: {
          ...profile,
          display_name: displayName,
          avatar_url: avatarUrl
        },
        likes: likes.filter(like => like.post_id === post.id),
        comments: comments.filter(comment => comment.post_id === post.id)
      };
    });

    setPosts(enriched);
    setLoading(false);
  };

  // INITIALIZE

  useEffect(() => {
    const initialize = async () => {
      await syncProfile();
      await loadPosts();
    };

    initialize();
  }, [user?.id]);

  // MEDIA PREVIEW

  useEffect(() => {
    if (!mediaFile) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(mediaFile);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [mediaFile]);

  // SELECT MEDIA

  const selectMedia = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      alert(
        kh
          ? "សូមជ្រើសរើសរូបភាព ឬវីដេអូប៉ុណ្ណោះ។"
          : "Please select an image or video."
      );
      e.target.value = "";
      return;
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      alert(
        kh
          ? "រូបភាពធំពេក។ អតិបរមា 10MB។"
          : "Image is too large. Maximum size is 10MB."
      );
      e.target.value = "";
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      alert(
        kh
          ? "វីដេអូធំពេក។ អតិបរមា 50MB។"
          : "Video is too large. Maximum size is 50MB."
      );
      e.target.value = "";
      return;
    }

    setMediaFile(file);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setPreview(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  // CREATE POST

  const createPost = async (e) => {
    e.preventDefault();

    if ((!content.trim() && !mediaFile) || !user) return;

    setPosting(true);

    let uploadedPath = null;

    try {
      let mediaUrl = null;
      let mediaType = null;

      if (mediaFile) {
        const extension = mediaFile.name.split(".").pop();

        const fileName =
          `${user.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

        const { data: uploadData, error: uploadError } =
          await supabase.storage
            .from(BUCKET)
            .upload(fileName, mediaFile, {
              cacheControl: "3600",
              upsert: false,
              contentType: mediaFile.type
            });

        if (uploadError) throw uploadError;

        uploadedPath = uploadData.path;

        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(uploadData.path);

        mediaUrl = publicData.publicUrl;

        mediaType = mediaFile.type.startsWith("image/")
          ? "image"
          : "video";
      }

      const { error } = await supabase
        .from("posts")
        .insert({
          user_id: user.id,
          content: content.trim(),
          post_type: "general",
          media_url: mediaUrl,
          media_type: mediaType
        });

      if (error) throw error;

      setContent("");
      removeMedia();

      await loadPosts();

    } catch (error) {
      if (uploadedPath) {
        await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);
      }

      alert(error.message || "Unable to create post.");

    } finally {
      setPosting(false);
    }
  };

  // EDIT POST

  const openEdit = (post) => {
    setEditingPost(post);
    setEditContent(post.content || "");
    setActiveMenu(null);
  };

  const saveEdit = async () => {
    if (!editingPost || !user) return;

    if (!editContent.trim() && !editingPost.media_url) {
      alert(t.emptyEdit);
      return;
    }

    setSavingEdit(true);

    const { data, error } = await supabase
      .from("posts")
      .update({
        content: editContent.trim(),
        updated_at: new Date().toISOString()
      })
      .eq("id", editingPost.id)
      .eq("user_id", user.id)
      .select()
      .maybeSingle();

    if (error) {
      alert(error.message);
      setSavingEdit(false);
      return;
    }

    if (!data) {
      alert(
        kh
          ? "មិនអាចកែប្រែ Post នេះបានទេ។"
          : "You cannot edit this post."
      );
      setSavingEdit(false);
      return;
    }

    setEditingPost(null);
    setEditContent("");
    setSavingEdit(false);

    alert(t.editSuccess);
    await loadPosts();
  };

  // DELETE POST

  const deletePost = async () => {
    if (!deletingPost || !user) return;

    setDeleting(true);

    const postToDelete = deletingPost;

    const { data, error } = await supabase
      .from("posts")
      .delete()
      .eq("id", postToDelete.id)
      .eq("user_id", user.id)
      .select("id");

    if (error) {
      alert(error.message);
      setDeleting(false);
      return;
    }

    if (!data?.length) {
      alert(
        kh
          ? "អ្នកមិនអាចលុប Post របស់អ្នកដទៃបានទេ។"
          : "You cannot delete another user's post."
      );
      setDeleting(false);
      return;
    }

    setPosts(prev => prev.filter(post => post.id !== postToDelete.id));
    setDeletingPost(null);
    setDeleting(false);

    // Remove associated media only when it belongs to this user.
    if (postToDelete.media_url) {
      try {
        const marker = `/storage/v1/object/public/${BUCKET}/`;
        const index = postToDelete.media_url.indexOf(marker);

        if (index !== -1) {
          const path = decodeURIComponent(
            postToDelete.media_url.slice(index + marker.length)
          );

          if (path.startsWith(`${user.id}/`)) {
            await supabase.storage
              .from(BUCKET)
              .remove([path]);
          }
        }
      } catch (storageError) {
        console.warn("Media cleanup failed:", storageError);
      }
    }

    alert(t.deleteSuccess);
  };

  // COPY POST LINK

  const copyPostLink = async (post) => {
    setActiveMenu(null);

    const link =
      `${window.location.origin}${window.location.pathname}#post-${post.id}`;

    try {
      await navigator.clipboard.writeText(link);
      setCopiedPost(post.id);
      setTimeout(() => setCopiedPost(null), 2200);
    } catch {
      window.prompt(
        kh ? "ចម្លង Link នេះ៖" : "Copy this link:",
        link
      );
    }
  };

  // LIKE

  const toggleLike = async (post) => {
    if (!user) return;

    const existing = post.likes.find(
      like => like.user_id === user.id
    );

    if (existing) {
      const { error } = await supabase
        .from("likes")
        .delete()
        .eq("id", existing.id);

      if (error) {
        alert(error.message);
        return;
      }
    } else {
      const { error } = await supabase
        .from("likes")
        .insert({
          post_id: post.id,
          user_id: user.id
        });

      if (error) {
        alert(error.message);
        return;
      }
    }

    await loadPosts();
  };

  // COMMENT

  const addComment = async (postId) => {
    const text = commentText[postId]?.trim();

    if (!text || !user) return;

    const { error } = await supabase
      .from("comments")
      .insert({
        post_id: postId,
        user_id: user.id,
        content: text
      });

    if (error) {
      alert(error.message);
      return;
    }

    setCommentText(prev => ({
      ...prev,
      [postId]: ""
    }));

    await loadPosts();
  };

  // DATE FORMAT

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString(
      kh ? "km-KH" : "en-US",
      {
        dateStyle: "medium",
        timeStyle: "short"
      }
    );
  };

  // MEDIA STYLE

  const mediaStyle = {
    width: "100%",
    maxHeight: MEDIA_MAX_HEIGHT,
    objectFit: "contain",
    display: "block",
    borderRadius: 12,
    background: "#f3f6fa",
    margin: "12px auto 16px"
  };

  return (
    <div style={{
      maxWidth: 760,
      margin: "0 auto",
      padding: "20px 12px"
    }}>

      {/* HEADER */}

      <div style={{ marginBottom: 22 }}>
        <h2 style={{ marginBottom: 6 }}>
          {t.community}
        </h2>

        <p style={{ color: "#718096", margin: 0 }}>
          {t.subtitle}
        </p>
      </div>

      {/* CREATE POST */}

      <form onSubmit={createPost} style={cardStyle}>

        <h3 style={{ marginTop: 0 }}>
          {t.create}
        </h3>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder={t.placeholder}
          rows={4}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 13,
            border: "1px solid #dce3ed",
            borderRadius: 12,
            resize: "vertical",
            fontSize: 15,
            outlineColor: "#2864a8",
            fontFamily: "inherit"
          }}
        />

        {preview && (
          <div style={{
            position: "relative",
            marginTop: 14,
            borderRadius: 12,
            overflow: "hidden",
            background: "#f3f6fa",
            maxHeight: MEDIA_MAX_HEIGHT
          }}>
            {mediaFile.type.startsWith("image/") ? (
              <img
                src={preview}
                alt="Preview"
                style={mediaStyle}
              />
            ) : (
              <video
                src={preview}
                controls
                playsInline
                preload="metadata"
                style={mediaStyle}
              />
            )}

            <button
              type="button"
              onClick={removeMedia}
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                background: "#172b4d",
                color: "#fff",
                border: 0,
                borderRadius: "50%",
                width: 34,
                height: 34,
                display: "grid",
                placeItems: "center"
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          marginTop: 14
        }}>

          <button
            type="button"
            onClick={() => {
              if (fileInput.current) {
                fileInput.current.accept = "image/*";
                fileInput.current.click();
              }
            }}
            style={buttonStyle}
          >
            <Image size={18} />
            {t.photo}
          </button>

          <button
            type="button"
            onClick={() => {
              if (fileInput.current) {
                fileInput.current.accept = "video/*";
                fileInput.current.click();
              }
            }}
            style={buttonStyle}
          >
            <Video size={18} />
            {t.video}
          </button>

          <input
            ref={fileInput}
            type="file"
            accept="image/*,video/*"
            hidden
            onChange={selectMedia}
          />
        </div>

        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: 14
        }}>
          <button
            type="submit"
            disabled={posting || (!content.trim() && !mediaFile)}
            style={{
              ...buttonStyle,
              background: "#174c91",
              color: "#fff",
              opacity: posting ? 0.6 : 1
            }}
          >
            {posting
              ? <Loader2 size={17} />
              : <Send size={16} />}

            {posting ? t.uploading : t.post}
          </button>
        </div>
      </form>

      {/* POSTS HEADER */}

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15
      }}>
        <h3>
          {t.latest}
        </h3>

        <button onClick={loadPosts} style={buttonStyle}>
          <RefreshCw size={15} />
          {t.refresh}
        </button>
      </div>

      {/* POSTS */}

      {loading ? (
        <p style={{ textAlign: "center", padding: 30 }}>
          {kh ? "កំពុងផ្ទុក..." : "Loading posts..."}
        </p>
      ) : posts.length === 0 ? (
        <div style={{
          ...cardStyle,
          textAlign: "center",
          color: "#718096"
        }}>
          {t.noPosts}
        </div>
      ) : (
        posts.map(post => {
          const liked = post.likes.some(
            like => like.user_id === user?.id
          );

          const isOwner = post.user_id === user?.id;

          const author =
            post.profile?.display_name || "WORKSPACE Member";

          const isEdited =
            post.updated_at &&
            new Date(post.updated_at).getTime() -
              new Date(post.created_at).getTime() > 1000;

          return (
            <article
              key={post.id}
              id={`post-${post.id}`}
              style={{
                ...cardStyle,
                position: "relative"
              }}
            >

              {/* AUTHOR */}

              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                marginBottom: 14
              }}>

                {post.profile?.avatar_url ? (
                  <img
                    src={post.profile.avatar_url}
                    alt=""
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      objectFit: "cover"
                    }}
                  />
                ) : (
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "#e7f0ff",
                    display: "grid",
                    placeItems: "center"
                  }}>
                    <User size={20} />
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{author}</b>

                  <div style={{
                    fontSize: 12,
                    color: "#8a97a8",
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 5
                  }}>
                    <Clock size={12} />
                    {formatDate(post.created_at)}

                    {isEdited && (
                      <span style={{
                        color: "#2876c4",
                        fontWeight: 700
                      }}>
                        · {t.edited}
                      </span>
                    )}
                  </div>
                </div>

                {/* POST MENU */}

                {isOwner && (
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === post.id ? null : post.id
                        )
                      }
                      aria-label="Post options"
                      style={{
                        border: 0,
                        background: "#f3f6fa",
                        color: "#61728a",
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer"
                      }}
                    >
                      <MoreHorizontal size={21} />
                    </button>

                    {activeMenu === post.id && (
                      <div style={{
                        position: "absolute",
                        right: 0,
                        top: 43,
                        width: 190,
                        background: "#fff",
                        border: "1px solid #e5eaf1",
                        borderRadius: 12,
                        boxShadow: "0 10px 30px rgba(20,40,70,.15)",
                        zIndex: 10,
                        padding: 6
                      }}>

                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          style={menuItemStyle}
                        >
                          <Edit3 size={16} />
                          {t.edit}
                        </button>

                        <button
                          type="button"
                          onClick={() => copyPostLink(post)}
                          style={menuItemStyle}
                        >
                          {copiedPost === post.id
                            ? <Check size={16} />
                            : <Copy size={16} />}
                          {copiedPost === post.id
                            ? t.copied
                            : t.copy}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeletingPost(post);
                            setActiveMenu(null);
                          }}
                          style={{
                            ...menuItemStyle,
                            color: "#d33b49"
                          }}
                        >
                          <Trash2 size={16} />
                          {t.delete}
                        </button>

                      </div>
                    )}
                  </div>
                )}

              </div>

              {/* POST CONTENT */}

              {post.content && (
                <p style={{
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.7,
                  margin: "12px 0 18px",
                  overflowWrap: "anywhere"
                }}>
                  {post.content}
                </p>
              )}

              {/* IMAGE */}

              {post.media_type === "image" && post.media_url && (
                <img
                  src={post.media_url}
                  alt="Community upload"
                  loading="lazy"
                  style={mediaStyle}
                />
              )}

              {/* VIDEO */}

              {post.media_type === "video" && post.media_url && (
                <video
                  src={post.media_url}
                  controls
                  playsInline
                  preload="metadata"
                  style={{
                    ...mediaStyle,
                    background: "#000"
                  }}
                />
              )}

              {/* ACTIONS */}

              <div style={{
                borderTop: "1px solid #edf0f5",
                paddingTop: 12,
                display: "flex",
                gap: 12
              }}>

                <button
                  onClick={() => toggleLike(post)}
                  style={{
                    ...buttonStyle,
                    background: liked ? "#ffecef" : "#edf4ff",
                    color: liked ? "#d33b59" : "#174c91"
                  }}
                >
                  <Heart
                    size={17}
                    fill={liked ? "currentColor" : "none"}
                  />
                  {post.likes.length}
                </button>

                <button
                  onClick={() => setOpenComments(prev => ({
                    ...prev,
                    [post.id]: !prev[post.id]
                  }))}
                  style={buttonStyle}
                >
                  <MessageCircle size={17} />
                  {post.comments.length}
                </button>
              </div>

              {/* COMMENTS */}

              {openComments[post.id] && (
                <div style={{ marginTop: 16 }}>

                  {post.comments.map(comment => (
                    <div
                      key={comment.id}
                      style={{
                        background: "#f5f7fa",
                        padding: 11,
                        borderRadius: 10,
                        marginBottom: 8
                      }}
                    >
                      <p style={{ margin: 0 }}>
                        {comment.content}
                      </p>
                    </div>
                  ))}

                  <div style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 12
                  }}>

                    <input
                      value={commentText[post.id] || ""}
                      onChange={e => setCommentText(prev => ({
                        ...prev,
                        [post.id]: e.target.value
                      }))}
                      placeholder={
                        kh ? "សរសេរ Comment..." : "Write a comment..."
                      }
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: 11,
                        border: "1px solid #dce3ed",
                        borderRadius: 10
                      }}
                    />

                    <button
                      onClick={() => addComment(post.id)}
                      style={{
                        ...buttonStyle,
                        background: "#174c91",
                        color: "#fff"
                      }}
                    >
                      <Send size={15} />
                    </button>
                  </div>
                </div>
              )}

            </article>
          );
        })
      )}

      {/* EDIT MODAL */}

      {editingPost && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>

            <div style={modalHeaderStyle}>
              <h3 style={{ margin: 0 }}>
                <Edit3 size={19} style={{ verticalAlign: "middle", marginRight: 8 }} />
                {t.edit}
              </h3>

              <button
                onClick={() => setEditingPost(null)}
                disabled={savingEdit}
                style={closeButtonStyle}
              >
                <X size={20} />
              </button>
            </div>

            <textarea
              autoFocus
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              rows={7}
              maxLength={5000}
              placeholder={t.placeholder}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 14,
                border: "1px solid #dce3ed",
                borderRadius: 12,
                resize: "vertical",
                fontSize: 15,
                lineHeight: 1.7,
                fontFamily: "inherit",
                outlineColor: "#2864a8"
              }}
            />

            {editingPost.media_url && (
              <p style={{
                color: "#718096",
                fontSize: 12,
                marginBottom: 0
              }}>
                {kh
                  ? "រូបភាព ឬវីដេអូដែលបានភ្ជាប់នឹងរក្សាទុកដដែល។"
                  : "The existing photo or video will remain attached."}
              </p>
            )}

            <div style={modalActionsStyle}>
              <button
                onClick={() => setEditingPost(null)}
                disabled={savingEdit}
                style={cancelButtonStyle}
              >
                {t.cancel}
              </button>

              <button
                onClick={saveEdit}
                disabled={savingEdit}
                style={primaryButtonStyle}
              >
                {savingEdit
                  ? <Loader2 size={16} />
                  : <Check size={16} />}
                {savingEdit ? t.saving : t.save}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {deletingPost && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>

            <div style={{
              width: 52,
              height: 52,
              borderRadius: 15,
              background: "#fff0f0",
              color: "#d33b49",
              display: "grid",
              placeItems: "center",
              marginBottom: 16
            }}>
              <Trash2 size={25} />
            </div>

            <h3 style={{ margin: "0 0 8px" }}>
              {t.delete}
            </h3>

            <p style={{
              color: "#718096",
              fontSize: 14,
              lineHeight: 1.7
            }}>
              {t.confirmDelete}
              <br />
              {t.deleteWarning}
            </p>

            <div style={modalActionsStyle}>
              <button
                onClick={() => setDeletingPost(null)}
                disabled={deleting}
                style={cancelButtonStyle}
              >
                {t.cancel}
              </button>

              <button
                onClick={deletePost}
                disabled={deleting}
                style={{
                  ...primaryButtonStyle,
                  background: "#d33b49"
                }}
              >
                {deleting
                  ? <Loader2 size={16} />
                  : <Trash2 size={16} />}
                {deleting ? t.deleting : t.confirm}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// MENU STYLE

const menuItemStyle = {
  width: "100%",
  border: 0,
  background: "#fff",
  padding: "11px 10px",
  display: "flex",
  alignItems: "center",
  gap: 10,
  textAlign: "left",
  borderRadius: 8,
  color: "#344761",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "inherit"
};

// MODAL STYLES

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  background: "rgba(12,25,45,.58)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16
};

const modalStyle = {
  width: "100%",
  maxWidth: 480,
  maxHeight: "90vh",
  overflowY: "auto",
  background: "#fff",
  borderRadius: 18,
  padding: 22,
  boxShadow: "0 20px 60px rgba(0,0,0,.2)"
};

const modalHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 18
};

const closeButtonStyle = {
  width: 36,
  height: 36,
  border: 0,
  borderRadius: 10,
  background: "#f1f4f8",
  color: "#52647c",
  display: "grid",
  placeItems: "center",
  cursor: "pointer"
};

const modalActionsStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 10,
  marginTop: 20,
  flexWrap: "wrap"
};

const cancelButtonStyle = {
  border: "1px solid #dce5f0",
  background: "#fff",
  color: "#61728a",
  borderRadius: 10,
  padding: "11px 16px",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit"
};

const primaryButtonStyle = {
  border: 0,
  background: "#174c91",
  color: "#fff",
  borderRadius: 10,
  padding: "11px 16px",
  fontWeight: 700,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  cursor: "pointer",
  fontFamily: "inherit"
};
