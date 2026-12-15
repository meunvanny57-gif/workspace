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
  Loader2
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

  const fileInput = useRef(null);

  const user = session?.user;
  const kh = lang === "km";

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
    cursor: "pointer"
  };

  // GET GOOGLE PROFILE INFORMATION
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

  // UPDATE DEFAULT PROFILE NAME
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

      if (error) {
        console.error("Profile update error:", error);
      }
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
      alert(error.message);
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
      const likeResult = await supabase
        .from("likes")
        .select("*")
        .in("post_id", postIds);

      likes = likeResult.data || [];

      const commentResult = await supabase
        .from("comments")
        .select("*")
        .in("post_id", postIds)
        .order("created_at", { ascending: true });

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

      // Use Google account information for current user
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
        likes: likes.filter(
          like => like.post_id === post.id
        ),
        comments: comments.filter(
          comment => comment.post_id === post.id
        )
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
      alert(kh
        ? "សូមជ្រើសរើសរូបភាព ឬវីដេអូប៉ុណ្ណោះ។"
        : "Please select an image or video."
      );

      e.target.value = "";
      return;
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      alert(kh
        ? "រូបភាពធំពេក។ អតិបរមា 10MB។"
        : "Image is too large. Maximum size is 10MB."
      );

      e.target.value = "";
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      alert(kh
        ? "វីដេអូធំពេក។ អតិបរមា 50MB។"
        : "Video is too large. Maximum size is 50MB."
      );

      e.target.value = "";
      return;
    }

    setMediaFile(file);
  };

  // REMOVE MEDIA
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

    let mediaUrl = null;
    let mediaType = null;
    let uploadedPath = null;

    try {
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
          {kh ? "សហគមន៍ WORKSPACE" : "WORKSPACE Community"}
        </h2>

        <p style={{ color: "#718096", margin: 0 }}>
          {kh
            ? "ចែករំលែកគំនិត រូបភាព និងវីដេអូរបស់អ្នក។"
            : "Share your ideas, photos and videos."}
        </p>
      </div>

      {/* CREATE POST */}

      <form onSubmit={createPost} style={cardStyle}>

        <h3 style={{ marginTop: 0 }}>
          {kh ? "បង្កើត Post ថ្មី" : "Create a post"}
        </h3>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder={
            kh
              ? "តើអ្នកចង់ចែករំលែកអ្វី?"
              : "What would you like to share?"
          }
          rows={4}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 13,
            border: "1px solid #dce3ed",
            borderRadius: 12,
            resize: "vertical",
            fontSize: 15,
            outlineColor: "#2864a8"
          }}
        />

        {/* PREVIEW */}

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

        {/* UPLOAD BUTTONS */}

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
            {kh ? "រូបភាព" : "Photo"}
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
            {kh ? "វីដេអូ" : "Video"}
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
            disabled={
              posting ||
              (!content.trim() && !mediaFile)
            }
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

            {posting
              ? (kh ? "កំពុងបង្ហោះ..." : "Uploading...")
              : (kh ? "បង្ហោះ" : "Post")}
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
          {kh ? "ព័ត៌មានថ្មីៗ" : "Latest posts"}
        </h3>

        <button
          onClick={loadPosts}
          style={buttonStyle}
        >
          <RefreshCw size={15} />
          {kh ? "ផ្ទុកឡើងវិញ" : "Refresh"}
        </button>
      </div>

      {/* POSTS */}

      {loading ? (
        <p style={{ textAlign: "center", padding: 30 }}>
          Loading posts...
        </p>
      ) : posts.length === 0 ? (
        <div style={{
          ...cardStyle,
          textAlign: "center",
          color: "#718096"
        }}>
          {kh
            ? "មិនទាន់មាន Post ទេ។ សូមបង្កើត Post ដំបូង!"
            : "No posts yet. Be the first to share!"}
        </div>
      ) : (
        posts.map(post => {
          const liked = post.likes.some(
            like => like.user_id === user?.id
          );

          const author =
            post.profile?.display_name || "WORKSPACE Member";

          return (
            <article key={post.id} style={cardStyle}>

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

                <div>
                  <b>{author}</b>

                  <div style={{
                    fontSize: 12,
                    color: "#8a97a8"
                  }}>
                    {new Date(post.created_at).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* TEXT */}

              {post.content && (
                <p style={{
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.7,
                  margin: "12px 0 18px"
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
                  preload="auto"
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
    </div>
  );
}
