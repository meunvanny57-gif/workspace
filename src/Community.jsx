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
  Clock,
  Share2,
  FileText,
  BarChart3,
  Globe,
  ChevronDown
} from "lucide-react";

const BUCKET = "community-media";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MEDIA_MAX_HEIGHT = 360;

export default function Community({ session, lang = "en" }) {
  const user = session?.user;
  const kh = lang === "km";

  const t = {
    placeholder: kh
      ? "តើអ្នកកំពុងគិតអ្វី? ចែករំលែកជាមួយសហគមន៍..."
      : "What’s on your mind? Share with the community...",
    photo: kh ? "រូបភាព" : "Photo",
    video: kh ? "វីដេអូ" : "Video",
    article: kh ? "អត្ថបទ" : "Article",
    poll: kh ? "ស្ទង់មតិ" : "Poll",
    comingSoon: kh ? "មុខងារនេះនឹងមានក្នុងពេលឆាប់ៗ" : "Coming soon",
    post: kh ? "បង្ហោះ" : "Post",
    posting: kh ? "កំពុងបង្ហោះ..." : "Posting...",
    latest: kh ? "ការបង្ហោះថ្មីៗ" : "Latest posts",
    refresh: kh ? "ផ្ទុកឡើងវិញ" : "Refresh",
    noPosts: kh
      ? "មិនទាន់មានការបង្ហោះនៅឡើយទេ។ ចាប់ផ្ដើមចែករំលែកមុនគេ!"
      : "No posts yet. Be the first to share something!",
    like: kh ? "ចូលចិត្ត" : "Like",
    comment: kh ? "មតិយោបល់" : "Comment",
    share: kh ? "ចែករំលែក" : "Share",
    writeComment: kh ? "សរសេរមតិយោបល់..." : "Write a comment...",
    send: kh ? "ផ្ញើ" : "Send",
    edit: kh ? "កែសម្រួល" : "Edit",
    delete: kh ? "លុប" : "Delete",
    copy: kh ? "ចម្លង Link" : "Copy link",
    cancel: kh ? "បោះបង់" : "Cancel",
    save: kh ? "រក្សាទុក" : "Save",
    confirmDelete: kh ? "បញ្ជាក់ការលុប" : "Confirm deletion",
    deleteWarning: kh
      ? "តើអ្នកប្រាកដថាចង់លុបការបង្ហោះនេះមែនទេ?"
      : "Are you sure you want to delete this post?",
    confirm: kh ? "លុប" : "Delete",
    deleting: kh ? "កំពុងលុប..." : "Deleting...",
    edited: kh ? "បានកែសម្រួល" : "Edited",
    copied: kh ? "បានចម្លង Link!" : "Link copied!",
    emptyEdit: kh ? "សូមបញ្ចូលអត្ថបទជាមុនសិន" : "Please enter some text first",
    editSuccess: kh ? "កែសម្រួលបានជោគជ័យ" : "Post updated successfully",
    deleteSuccess: kh ? "លុបបានជោគជ័យ" : "Post deleted successfully",
    loadError: kh ? "មិនអាចទាញយកការបង្ហោះបានទេ" : "Could not load posts",
    uploadError: kh ? "មិនអាច Upload ឯកសារបានទេ" : "Could not upload media",
    imageTooLarge: kh
      ? "រូបភាពមិនអាចធំជាង 10MB បានទេ"
      : "Image must be smaller than 10MB",
    videoTooLarge: kh
      ? "វីដេអូមិនអាចធំជាង 50MB បានទេ"
      : "Video must be smaller than 50MB",
    invalidFile: kh
      ? "សូមជ្រើសរើសរូបភាព ឬវីដេអូត្រឹមត្រូវ"
      : "Please select a valid image or video",
    shareError: kh ? "មិនអាចចែករំលែកបានទេ" : "Unable to share this post",
    public: kh ? "សាធារណៈ" : "Public",
    justNow: kh ? "ទើបតែ" : "Just now",
    loading: kh ? "កំពុងផ្ទុក..." : "Loading..."
  };

  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [preview, setPreview] = useState("");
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
  const menuRef = useRef(null);

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e8edf3",
    borderRadius: 14,
    boxShadow: "0 2px 10px rgba(20,40,70,0.035)"
  };

  const buttonStyle = {
    border: "none",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    fontWeight: 600
  };

  const getGoogleProfile = () => {
    const metadata = user?.user_metadata || {};

    return {
      display_name:
        metadata.full_name ||
        metadata.name ||
        metadata.user_name ||
        user?.email?.split("@")[0] ||
        "WORKSPACE User",
      avatar_url:
        metadata.avatar_url ||
        metadata.picture ||
        ""
    };
  };

  const syncProfile = async () => {
    if (!user?.id) return;

    try {
      const googleProfile = getGoogleProfile();

      const { data } = await supabase
        .from("profiles")
        .select("id,display_name,avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!data) {
        await supabase.from("profiles").upsert({
          id: user.id,
          display_name: googleProfile.display_name,
          avatar_url: googleProfile.avatar_url
        });
        return;
      }

      const updates = {};

      if (!data.display_name) {
        updates.display_name = googleProfile.display_name;
      }

      if (!data.avatar_url && googleProfile.avatar_url) {
        updates.avatar_url = googleProfile.avatar_url;
      }

      if (Object.keys(updates).length > 0) {
        await supabase
          .from("profiles")
          .update(updates)
          .eq("id", user.id);
      }
    } catch (error) {
      console.error("Profile sync error:", error);
    }
  };

  const loadPosts = async () => {
    setLoading(true);

    try {
      const { data: postData, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!postData || postData.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }

      const userIds = [...new Set(postData.map(post => post.user_id))];
      const postIds = postData.map(post => post.id);

      const [
        { data: profiles },
        { data: likes },
        { data: comments }
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .in("id", userIds),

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

      const profileMap = {};
      (profiles || []).forEach(profile => {
        profileMap[profile.id] = profile;
      });

      const enrichedPosts = postData.map(post => {
        const postLikes = (likes || []).filter(
          like => like.post_id === post.id
        );

        const postComments = (comments || []).filter(
          comment => comment.post_id === post.id
        );

        return {
          ...post,
          profile: profileMap[post.user_id] || {},
          likes: postLikes,
          comments: postComments,
          likedByMe: postLikes.some(
            like => like.user_id === user?.id
          )
        };
      });

      setPosts(enrichedPosts);
    } catch (error) {
      console.error("Load posts error:", error);
      alert(t.loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;

    const initialize = async () => {
      await syncProfile();
      await loadPosts();
    };

    initialize();
  }, [user?.id]);

  useEffect(() => {
    if (!mediaFile) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(mediaFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [mediaFile]);

  useEffect(() => {
    const closeMenu = event => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    };

    document.addEventListener("mousedown", closeMenu);

    return () => {
      document.removeEventListener("mousedown", closeMenu);
    };
  }, []);

  const selectMedia = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      alert(t.invalidFile);
      event.target.value = "";
      return;
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      alert(t.imageTooLarge);
      event.target.value = "";
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      alert(t.videoTooLarge);
      event.target.value = "";
      return;
    }

    setMediaFile(file);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setPreview("");

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  const createPost = async event => {
    event.preventDefault();

    if (!user?.id || posting) return;

    if (!content.trim() && !mediaFile) return;

    setPosting(true);

    let uploadedPath = null;

    try {
      let mediaUrl = null;
      let mediaType = null;

      if (mediaFile) {
        const extension =
          mediaFile.name.split(".").pop()?.toLowerCase() || "file";

        uploadedPath =
          `${user.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(uploadedPath, mediaFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: mediaFile.type
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(uploadedPath);

        mediaUrl = publicData.publicUrl;
        mediaType = mediaFile.type.startsWith("video/")
          ? "video"
          : "image";
      }

      const { error: insertError } = await supabase
        .from("posts")
        .insert({
          user_id: user.id,
          content: content.trim(),
          image_url: mediaType === "image" ? mediaUrl : null,
          media_url: mediaUrl,
          media_type: mediaType,
          post_type: mediaType || "text"
        });

      if (insertError) throw insertError;

      setContent("");
      removeMedia();

      await loadPosts();
    } catch (error) {
      console.error("Create post error:", error);

      if (uploadedPath) {
        await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);
      }

      alert(error?.message || t.uploadError);
    } finally {
      setPosting(false);
    }
  };

  const startEdit = post => {
    setEditingPost(post);
    setEditContent(post.content || "");
    setActiveMenu(null);
  };

  const saveEdit = async () => {
    if (!editingPost || savingEdit) return;

    if (!editContent.trim()) {
      alert(t.emptyEdit);
      return;
    }

    setSavingEdit(true);

    try {
      const { error } = await supabase
        .from("posts")
        .update({
          content: editContent.trim(),
          updated_at: new Date().toISOString()
        })
        .eq("id", editingPost.id)
        .eq("user_id", user.id);

      if (error) throw error;

      setEditingPost(null);
      setEditContent("");

      await loadPosts();

      alert(t.editSuccess);
    } catch (error) {
      console.error("Edit post error:", error);
      alert(error.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const deletePost = async () => {
    if (!deletingPost || deleting) return;

    setDeleting(true);

    try {
      const { error } = await supabase
        .from("posts")
        .delete()
        .eq("id", deletingPost.id)
        .eq("user_id", user.id);

      if (error) throw error;

      const mediaUrl =
        deletingPost.media_url || deletingPost.image_url;

      if (mediaUrl && mediaUrl.includes(`/${BUCKET}/`)) {
        try {
          const path = mediaUrl.split(`/${BUCKET}/`)[1];
          const decodedPath = decodeURIComponent(path.split("?")[0]);

          if (decodedPath.startsWith(`${user.id}/`)) {
            await supabase.storage
              .from(BUCKET)
              .remove([decodedPath]);
          }
        } catch (storageError) {
          console.error("Media cleanup error:", storageError);
        }
      }

      setDeletingPost(null);

      await loadPosts();

      alert(t.deleteSuccess);
    } catch (error) {
      console.error("Delete post error:", error);
      alert(error.message);
    } finally {
      setDeleting(false);
    }
  };

  const getPostLink = post => {
    return `${window.location.origin}${window.location.pathname}#post-${post.id}`;
  };

  const copyPostLink = async post => {
    const link = getPostLink(post);

    try {
      await navigator.clipboard.writeText(link);
      setCopiedPost(post.id);
      setTimeout(() => setCopiedPost(null), 2000);
    } catch (error) {
      window.prompt("Copy this link:", link);
    }

    setActiveMenu(null);
  };

  const sharePost = async post => {
    const link = getPostLink(post);
    const shareText = post.content
      ? post.content.slice(0, 180)
      : "Check out this post on WORKSPACE!";

    try {
      if (navigator.share) {
        await navigator.share({
          title: "WORKSPACE",
          text: shareText,
          url: link
        });
      } else {
        await navigator.clipboard.writeText(link);
        setCopiedPost(post.id);
        setTimeout(() => setCopiedPost(null), 2000);
      }
    } catch (error) {
      if (error.name === "AbortError") return;

      try {
        await navigator.clipboard.writeText(link);
        setCopiedPost(post.id);
        setTimeout(() => setCopiedPost(null), 2000);
      } catch {
        alert(t.shareError);
      }
    }
  };

  const toggleLike = async post => {
    if (!user?.id) return;

    const alreadyLiked = post.likedByMe;

    setPosts(current =>
      current.map(item =>
        item.id === post.id
          ? {
              ...item,
              likedByMe: !alreadyLiked,
              likes: alreadyLiked
                ? item.likes.filter(like => like.user_id !== user.id)
                : [...item.likes, { user_id: user.id }]
            }
          : item
      )
    );

    try {
      if (alreadyLiked) {
        const { error } = await supabase
          .from("likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("likes")
          .insert({
            post_id: post.id,
            user_id: user.id
          });

        if (error) throw error;
      }
    } catch (error) {
      console.error("Like error:", error);
      await loadPosts();
    }
  };

  const addComment = async postId => {
    const text = commentText[postId]?.trim();

    if (!text || !user?.id) return;

    try {
      const { error } = await supabase
        .from("comments")
        .insert({
          post_id: postId,
          user_id: user.id,
          content: text
        });

      if (error) throw error;

      setCommentText(current => ({
        ...current,
        [postId]: ""
      }));

      await loadPosts();
    } catch (error) {
      console.error("Comment error:", error);
      alert(error.message);
    }
  };

  const formatDate = date => {
    if (!date) return "";

    const value = new Date(date);
    const now = new Date();
    const diff = Math.floor((now - value) / 1000);

    if (diff < 60) return t.justNow;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d`;

    return value.toLocaleDateString(kh ? "km-KH" : "en-US", {
      month: "short",
      day: "numeric",
      year:
        value.getFullYear() !== now.getFullYear()
          ? "numeric"
          : undefined
    });
  };

  const getProfileName = post => {
    return (
      post.profile?.display_name ||
      post.profile?.full_name ||
      "WORKSPACE User"
    );
  };

  const getProfileAvatar = post => {
    return post.profile?.avatar_url || "";
  };

  const renderAvatar = (avatar, size = 42) => (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        background: "#eaf0f8",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#31547d"
      }}
    >
      {avatar ? (
        <img
          src={avatar}
          alt="Profile"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover"
          }}
        />
      ) : (
        <User size={size * 0.48} />
      )}
    </div>
  );

  const renderMedia = post => {
    const mediaUrl = post.media_url || post.image_url;

    if (!mediaUrl) return null;

    const isVideo =
      post.media_type === "video" ||
      post.post_type === "video" ||
      /\.(mp4|mov|webm|m4v)(\?|$)/i.test(mediaUrl);

    if (isVideo) {
      return (
        <video
          src={mediaUrl}
          controls
          playsInline
          preload="metadata"
          style={{
            display: "block",
            width: "100%",
            maxHeight: MEDIA_MAX_HEIGHT,
            objectFit: "contain",
            background: "#f3f6fa",
            borderRadius: 10,
            marginTop: 12
          }}
        />
      );
    }

    return (
      <img
        src={mediaUrl}
        alt="Post attachment"
        loading="lazy"
        style={{
          display: "block",
          width: "100%",
          maxHeight: MEDIA_MAX_HEIGHT,
          objectFit: "contain",
          background: "#f3f6fa",
          borderRadius: 10,
          marginTop: 12
        }}
      />
    );
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 760,
        margin: "0 auto",
        padding: "8px 12px 30px",
        boxSizing: "border-box",
        color: "#172b4d"
      }}
    >
      {/* CREATE POST */}
      <form
        onSubmit={createPost}
        style={{
          ...cardStyle,
          padding: 15,
          marginBottom: 18
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 11
          }}
        >
          {renderAvatar(getGoogleProfile().avatar_url, 44)}

          <textarea
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder={t.placeholder}
            rows={2}
            style={{
              flex: 1,
              minWidth: 0,
              resize: "vertical",
              border: "1px solid #e2e8f0",
              borderRadius: 24,
              padding: "12px 15px",
              outline: "none",
              fontFamily: "inherit",
              fontSize: 14,
              lineHeight: 1.5,
              color: "#172b4d",
              background: "#f8fafc",
              boxSizing: "border-box"
            }}
          />
        </div>

        {preview && (
          <div
            style={{
              position: "relative",
              marginTop: 14,
              borderRadius: 12,
              overflow: "hidden",
              background: "#f3f6fa"
            }}
          >
            <button
              type="button"
              onClick={removeMedia}
              aria-label="Remove media"
              style={{
                ...buttonStyle,
                position: "absolute",
                top: 9,
                right: 9,
                zIndex: 2,
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "rgba(20,35,55,0.78)",
                color: "#fff"
              }}
            >
              <X size={17} />
            </button>

            {mediaFile?.type.startsWith("video/") ? (
              <video
                src={preview}
                controls
                playsInline
                preload="metadata"
                style={{
                  display: "block",
                  width: "100%",
                  maxHeight: MEDIA_MAX_HEIGHT,
                  objectFit: "contain",
                  background: "#f3f6fa"
                }}
              />
            ) : (
              <img
                src={preview}
                alt="Preview"
                style={{
                  display: "block",
                  width: "100%",
                  maxHeight: MEDIA_MAX_HEIGHT,
                  objectFit: "contain"
                }}
              />
            )}
          </div>
        )}

        <input
          ref={fileInput}
          type="file"
          accept="image/*,video/*"
          onChange={selectMedia}
          style={{ display: "none" }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap",
            borderTop: "1px solid #edf1f5",
            marginTop: 14,
            paddingTop: 12
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              flexWrap: "wrap"
            }}
          >
            <button
              type="button"
              onClick={() => {
                if (fileInput.current) {
                  fileInput.current.accept = "image/*";
                  fileInput.current.click();
                }
              }}
              style={{
                ...buttonStyle,
                padding: "9px 10px",
                background: "transparent",
                color: "#4776a9",
                fontSize: 13,
                borderRadius: 8
              }}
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
              style={{
                ...buttonStyle,
                padding: "9px 10px",
                background: "transparent",
                color: "#368b70",
                fontSize: 13,
                borderRadius: 8
              }}
            >
              <Video size={18} />
              {t.video}
            </button>

            <button
              type="button"
              disabled
              title={t.comingSoon}
              onClick={() => alert(t.comingSoon)}
              style={{
                ...buttonStyle,
                padding: "9px 8px",
                background: "transparent",
                color: "#a0aab7",
                fontSize: 13,
                borderRadius: 8,
                opacity: 0.65
              }}
            >
              <FileText size={17} />
              {t.article}
            </button>

            <button
              type="button"
              disabled
              title={t.comingSoon}
              onClick={() => alert(t.comingSoon)}
              style={{
                ...buttonStyle,
                padding: "9px 8px",
                background: "transparent",
                color: "#a0aab7",
                fontSize: 13,
                borderRadius: 8,
                opacity: 0.65
              }}
            >
              <BarChart3 size={17} />
              {t.poll}
            </button>
          </div>

          <button
            type="submit"
            disabled={posting || (!content.trim() && !mediaFile)}
            style={{
              ...buttonStyle,
              padding: "10px 20px",
              borderRadius: 22,
              background:
                posting || (!content.trim() && !mediaFile)
                  ? "#aabbd0"
                  : "#1557a6",
              color: "#fff",
              fontSize: 13,
              minWidth: 92
            }}
          >
            {posting ? (
              <>
                <Loader2 size={15} className="workspace-spin" />
                {t.posting}
              </>
            ) : (
              <>
                <Send size={15} />
                {t.post}
              </>
            )}
          </button>
        </div>
      </form>

      {/* FEED HEADER */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          margin: "18px 2px 12px"
        }}
      >
        <h3
          style={{
            fontSize: 17,
            fontWeight: 750,
            margin: 0,
            color: "#172b4d"
          }}
        >
          {t.latest}
        </h3>

        <button
          type="button"
          onClick={loadPosts}
          disabled={loading}
          style={{
            ...buttonStyle,
            padding: "7px 10px",
            borderRadius: 8,
            color: "#4776a9",
            background: "#eef4fb",
            fontSize: 12
          }}
        >
          <RefreshCw
            size={14}
            className={loading ? "workspace-spin" : ""}
          />
          {t.refresh}
        </button>
      </div>

      {/* POSTS */}
      {loading ? (
        <div
          style={{
            ...cardStyle,
            padding: 35,
            textAlign: "center",
            color: "#8291a5"
          }}
        >
          <Loader2
            size={25}
            className="workspace-spin"
            style={{ margin: "0 auto 10px" }}
          />
          {t.loading}
        </div>
      ) : posts.length === 0 ? (
        <div
          style={{
            ...cardStyle,
            padding: "40px 20px",
            textAlign: "center",
            color: "#8291a5"
          }}
        >
          <MessageCircle
            size={34}
            style={{ marginBottom: 12, opacity: 0.55 }}
          />
          <div>{t.noPosts}</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 13 }}>
          {posts.map(post => {
            const isOwner = post.user_id === user?.id;
            const isCommentOpen = !!openComments[post.id];

            return (
              <article
                id={`post-${post.id}`}
                key={post.id}
                style={{
                  ...cardStyle,
                  padding: 15,
                  scrollMarginTop: 90
                }}
              >
                {/* AUTHOR */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10
                  }}
                >
                  {renderAvatar(getProfileAvatar(post), 44)}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 750,
                        fontSize: 14,
                        color: "#172b4d",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {getProfileName(post)}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        marginTop: 4,
                        fontSize: 11,
                        color: "#8794a6"
                      }}
                    >
                      <Clock size={11} />
                      {formatDate(post.created_at)}
                      <span>·</span>
                      <Globe size={11} />
                      {t.public}
                      {post.updated_at &&
                        post.updated_at !== post.created_at && (
                          <>
                            <span>·</span>
                            {t.edited}
                          </>
                        )}
                    </div>
                  </div>

                  {isOwner && (
                    <div
                      ref={activeMenu === post.id ? menuRef : null}
                      style={{ position: "relative" }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenu(
                            activeMenu === post.id ? null : post.id
                          )
                        }
                        aria-label="Post menu"
                        style={{
                          ...buttonStyle,
                          width: 35,
                          height: 35,
                          borderRadius: "50%",
                          background: "transparent",
                          color: "#748398"
                        }}
                      >
                        <MoreHorizontal size={21} />
                      </button>

                      {activeMenu === post.id && (
                        <div
                          style={{
                            position: "absolute",
                            top: 38,
                            right: 0,
                            width: 175,
                            background: "#fff",
                            border: "1px solid #e5eaf0",
                            borderRadius: 11,
                            boxShadow: "0 8px 25px rgba(20,40,70,0.14)",
                            padding: 5,
                            zIndex: 10
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => startEdit(post)}
                            style={menuItemStyle}
                          >
                            <Edit3 size={15} />
                            {t.edit}
                          </button>

                          <button
                            type="button"
                            onClick={() => copyPostLink(post)}
                            style={menuItemStyle}
                          >
                            <Copy size={15} />
                            {copiedPost === post.id ? t.copied : t.copy}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeletingPost(post);
                              setActiveMenu(null);
                            }}
                            style={{
                              ...menuItemStyle,
                              color: "#d34848"
                            }}
                          >
                            <Trash2 size={15} />
                            {t.delete}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* POST CONTENT */}
                {post.content && (
                  <div
                    style={{
                      fontSize: 14,
                      lineHeight: 1.7,
                      color: "#34445a",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      marginTop: 13
                    }}
                  >
                    {post.content}
                  </div>
                )}

                {/* POST MEDIA */}
                {renderMedia(post)}

                {/* COUNTS */}
                {(post.likes.length > 0 ||
                  post.comments.length > 0) && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 2px 9px",
                      color: "#8291a5",
                      fontSize: 12
                    }}
                  >
                    <span>
                      {post.likes.length > 0 &&
                        `♥ ${post.likes.length}`}
                    </span>

                    <span>
                      {post.comments.length > 0 &&
                        `${post.comments.length} ${t.comment}`}
                    </span>
                  </div>
                )}

                {/* ACTION BAR */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    borderTop: "1px solid #edf1f5",
                    marginTop: 8,
                    paddingTop: 7,
                    gap: 4
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleLike(post)}
                    style={{
                      ...actionButtonStyle,
                      color: post.likedByMe ? "#1767b1" : "#68798d"
                    }}
                  >
                    <Heart
                      size={19}
                      fill={post.likedByMe ? "#1767b1" : "none"}
                    />
                    {t.like}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenComments(current => ({
                        ...current,
                        [post.id]: !current[post.id]
                      }))
                    }
                    style={actionButtonStyle}
                  >
                    <MessageCircle size={19} />
                    {t.comment}
                  </button>

                  <button
                    type="button"
                    onClick={() => sharePost(post)}
                    style={actionButtonStyle}
                  >
                    <Share2 size={19} />
                    {copiedPost === post.id ? t.copied : t.share}
                  </button>
                </div>

                {/* COMMENTS */}
                {isCommentOpen && (
                  <div
                    style={{
                      borderTop: "1px solid #edf1f5",
                      marginTop: 8,
                      paddingTop: 12
                    }}
                  >
                    {post.comments.map(comment => (
                      <div
                        key={comment.id}
                        style={{
                          display: "flex",
                          gap: 9,
                          marginBottom: 12
                        }}
                      >
                        {renderAvatar(
                          comment.user_id === user?.id
                            ? getGoogleProfile().avatar_url
                            : "",
                          31
                        )}

                        <div
                          style={{
                            background: "#f3f6fa",
                            borderRadius: 12,
                            padding: "8px 12px",
                            flex: 1,
                            minWidth: 0
                          }}
                        >
                          <div
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#52647a",
                              marginBottom: 3
                            }}
                          >
                            {comment.user_id === user?.id
                              ? getGoogleProfile().display_name
                              : "WORKSPACE User"}
                          </div>

                          <div
                            style={{
                              fontSize: 13,
                              color: "#34445a",
                              lineHeight: 1.5,
                              overflowWrap: "anywhere"
                            }}
                          >
                            {comment.content}
                          </div>
                        </div>
                      </div>
                    ))}

                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "center",
                        marginTop: 10
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          value={commentText[post.id] || ""}
                          onChange={event =>
                            setCommentText(current => ({
                              ...current,
                              [post.id]: event.target.value
                            }))
                          }
                          onKeyDown={event => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              addComment(post.id);
                            }
                          }}
                          placeholder={t.writeComment}
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            border: "1px solid #e2e8f0",
                            borderRadius: 22,
                            padding: "10px 14px",
                            outline: "none",
                            fontFamily: "inherit",
                            fontSize: 13,
                            background: "#f8fafc"
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => addComment(post.id)}
                        disabled={!commentText[post.id]?.trim()}
                        style={{
                          ...buttonStyle,
                          width: 39,
                          height: 39,
                          borderRadius: "50%",
                          background: "#1557a6",
                          color: "#fff",
                          opacity: commentText[post.id]?.trim() ? 1 : 0.45
                        }}
                      >
                        <Send size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* EDIT MODAL */}
      {editingPost && (
        <div style={modalOverlayStyle}>
          <div style={modalCardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 15
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17 }}>
                {t.edit}
              </h3>

              <button
                type="button"
                onClick={() => setEditingPost(null)}
                style={modalCloseStyle}
              >
                <X size={19} />
              </button>
            </div>

            <textarea
              value={editContent}
              onChange={event => setEditContent(event.target.value)}
              rows={6}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 12,
                border: "1px solid #dce4ed",
                borderRadius: 10,
                fontFamily: "inherit",
                fontSize: 14,
                resize: "vertical",
                outline: "none"
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 9,
                marginTop: 15
              }}
            >
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                style={secondaryButtonStyle}
              >
                {t.cancel}
              </button>

              <button
                type="button"
                onClick={saveEdit}
                disabled={savingEdit}
                style={primaryButtonStyle}
              >
                {savingEdit ? (
                  <Loader2 size={15} className="workspace-spin" />
                ) : (
                  <Check size={15} />
                )}
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deletingPost && (
        <div style={modalOverlayStyle}>
          <div style={modalCardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 15
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 17,
                  color: "#c43e3e"
                }}
              >
                {t.confirmDelete}
              </h3>

              <button
                type="button"
                onClick={() => setDeletingPost(null)}
                style={modalCloseStyle}
              >
                <X size={19} />
              </button>
            </div>

            <p
              style={{
                fontSize: 14,
                lineHeight: 1.6,
                color: "#64748b"
              }}
            >
              {t.deleteWarning}
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 9,
                marginTop: 20
              }}
            >
              <button
                type="button"
                onClick={() => setDeletingPost(null)}
                style={secondaryButtonStyle}
              >
                {t.cancel}
              </button>

              <button
                type="button"
                onClick={deletePost}
                disabled={deleting}
                style={{
                  ...primaryButtonStyle,
                  background: "#d74747"
                }}
              >
                {deleting ? (
                  <Loader2 size={15} className="workspace-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                {deleting ? t.deleting : t.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .workspace-spin {
          animation: workspaceSpin 1s linear infinite;
        }

        @keyframes workspaceSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 480px) {
          .workspace-community-action {
            font-size: 11px;
          }
        }
      `}</style>
    </div>
  );
}

const menuItemStyle = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 11px",
  border: "none",
  borderRadius: 7,
  background: "transparent",
  color: "#40536b",
  fontSize: 13,
  fontWeight: 600,
  textAlign: "left",
  cursor: "pointer",
  fontFamily: "inherit"
};

const actionButtonStyle = {
  border: "none",
  background: "transparent",
  borderRadius: 8,
  minHeight: 40,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 7,
  color: "#68798d",
  fontSize: 12,
  fontWeight: 650,
  cursor: "pointer",
  fontFamily: "inherit"
};

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(12,25,43,0.52)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 18,
  zIndex: 9999
};

const modalCardStyle = {
  width: "100%",
  maxWidth: 440,
  background: "#fff",
  borderRadius: 16,
  padding: 20,
  boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
  boxSizing: "border-box"
};

const modalCloseStyle = {
  border: "none",
  background: "#f1f5f9",
  color: "#52647a",
  borderRadius: "50%",
  width: 32,
  height: 32,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer"
};

const secondaryButtonStyle = {
  border: "1px solid #dce4ed",
  background: "#fff",
  color: "#52647a",
  borderRadius: 9,
  padding: "10px 15px",
  fontWeight: 650,
  cursor: "pointer",
  fontFamily: "inherit"
};

const primaryButtonStyle = {
  border: "none",
  background: "#1557a6",
  color: "#fff",
  borderRadius: 9,
  padding: "10px 16px",
  fontWeight: 650,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  fontFamily: "inherit"
};
