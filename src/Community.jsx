import React, { useState, useEffect } from "react";
import { supabase } from "./supabase";
import {
  Send,
  Heart,
  MessageCircle,
  RefreshCw,
  User
} from "lucide-react";

export default function Community({ session, lang = "en" }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [commentText, setCommentText] = useState({});
  const [openComments, setOpenComments] = useState({});

  const user = session?.user;
  const kh = lang === "km";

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

    const userIds = [...new Set((data || []).map(p => p.user_id))];
    const postIds = (data || []).map(p => p.id);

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
      profiles.map(p => [p.id, p])
    );

    const enriched = (data || []).map(post => ({
      ...post,
      profile: profileMap[post.user_id],
      likes: likes.filter(l => l.post_id === post.id),
      comments: comments.filter(c => c.post_id === post.id)
    }));

    setPosts(enriched);
    setLoading(false);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const createPost = async (e) => {
    e.preventDefault();

    if (!content.trim() || !user) return;

    setPosting(true);

    const { error } = await supabase
      .from("posts")
      .insert({
        user_id: user.id,
        content: content.trim(),
        post_type: "general"
      });

    if (error) {
      alert(error.message);
    } else {
      setContent("");
      await loadPosts();
    }

    setPosting(false);
  };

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
    gap: 7,
    cursor: "pointer"
  };

  return (
    <div style={{
      maxWidth: 760,
      margin: "0 auto",
      padding: "20px 12px"
    }}>

      <div style={{ marginBottom: 22 }}>
        <h2 style={{ marginBottom: 6 }}>
          {kh ? "សហគមន៍ WORKSPACE" : "WORKSPACE Community"}
        </h2>

        <p style={{ color: "#718096", margin: 0 }}>
          {kh
            ? "ចែករំលែកគំនិត និងបទពិសោធន៍ការងាររបស់អ្នក។"
            : "Share your ideas and workplace experiences."}
        </p>
      </div>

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

        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: 12
        }}>
          <button
            type="submit"
            disabled={posting || !content.trim()}
            style={{
              ...buttonStyle,
              background: "#174c91",
              color: "#fff",
              opacity: posting || !content.trim() ? 0.6 : 1
            }}
          >
            <Send size={16} />
            {posting
              ? "Posting..."
              : kh ? "បង្ហោះ" : "Post"}
          </button>
        </div>
      </form>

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
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      objectFit: "cover"
                    }}
                  />
                ) : (
                  <div style={{
                    width: 42,
                    height: 42,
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

              <p style={{
                whiteSpace: "pre-wrap",
                lineHeight: 1.7,
                margin: "12px 0 18px"
              }}>
                {post.content}
              </p>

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
