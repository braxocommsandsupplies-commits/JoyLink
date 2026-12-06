
import { useEffect, useState } from "react";
import {
  Heart,
  MessageCircle,
  Send,
  Share2,
  Gift,
  Sparkles,
  Trash2
} from "lucide-react";

import { supabase } from "./supabaseClient";
import "./ChristmasWall.css";

function ChristmasWall({ session }) {
  const [posts, setPosts] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const user = session?.user;

  const memberName =
    user?.user_metadata?.full_name ||
    user?.email ||
    "";

  // Load posts, comments and likes from Supabase
  const loadPosts = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: postData, error: postError } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (postError) throw postError;

      if (!postData || postData.length === 0) {
        setPosts([]);
        return;
      }

      const postIds = postData.map((post) => post.id);

      const [
        { data: commentData, error: commentError },
        { data: likeData, error: likeError }
      ] = await Promise.all([
        supabase
          .from("comments")
          .select("*")
          .in("post_id", postIds)
          .order("created_at", { ascending: true }),

        supabase
          .from("likes")
          .select("*")
          .in("post_id", postIds)
      ]);

      if (commentError) throw commentError;
      if (likeError) throw likeError;

      const formattedPosts = postData.map((post) => {
        const postComments = (commentData || [])
          .filter((comment) => comment.post_id === post.id)
          .map((comment) => ({
            id: comment.id,
            text: comment.message,
            name: comment.author_name
          }));

        const postLikes = (likeData || [])
          .filter((like) => like.post_id === post.id);

        return {
          id: post.id,
          user_id: post.user_id,
          name: post.author_name,
          message: post.message,
          date: post.created_at,
          likes: postLikes.length,
          liked: postLikes.some(
            (like) => like.user_id === user?.id
          ),
          comments: postComments
        };
      });

      setPosts(formattedPosts);
    } catch (err) {
      setError(err.message || "Unable to load community greetings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setName(memberName);
  }, [memberName]);

  useEffect(() => {
    loadPosts();
  }, [user?.id]);

  // Publish a new post
  const publishPost = async (event) => {
    event.preventDefault();

    if (!user) {
      setError("Please sign in before publishing a message.");
      return;
    }

    if (!name.trim() || !message.trim()) return;

    setSubmitting(true);
    setError("");

    try {
      const { error: insertError } = await supabase
        .from("posts")
        .insert({
          user_id: user.id,
          author_name: name.trim(),
          message: message.trim()
        });

      if (insertError) throw insertError;

      setMessage("");
      await loadPosts();
    } catch (err) {
      setError(err.message || "Your message could not be published.");
    } finally {
      setSubmitting(false);
    }
  };

  // Like or unlike a post
  const toggleLike = async (post) => {
    if (!user) {
      setError("Please sign in to like a message.");
      return;
    }

    setError("");

    try {
      if (post.liked) {
        const { error: deleteError } = await supabase
          .from("likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", user.id);

        if (deleteError) throw deleteError;
      } else {
        const { error: insertError } = await supabase
          .from("likes")
          .insert({
            post_id: post.id,
            user_id: user.id
          });

        if (insertError) throw insertError;
      }

      await loadPosts();
    } catch (err) {
      setError(err.message || "Unable to update your like.");
    }
  };

  // Add a comment
  const addComment = async (postId) => {
    const comment = commentInputs[postId]?.trim();

    if (!user) {
      setError("Please sign in to comment.");
      return;
    }

    if (!comment) return;

    setError("");

    try {
      const { error: insertError } = await supabase
        .from("comments")
        .insert({
          post_id: postId,
          user_id: user.id,
          author_name: memberName,
          message: comment
        });

      if (insertError) throw insertError;

      setCommentInputs((current) => ({
        ...current,
        [postId]: ""
      }));

      await loadPosts();
    } catch (err) {
      setError(err.message || "Unable to add your comment.");
    }
  };

  // Share a post through WhatsApp
  const sharePost = (post) => {
    const text = `🎄 ${post.name} says:\n\n${post.message}\n\nShared on JoyLink - Share the Joy. Connect the World.`;

    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Delete only your own post
  const deletePost = async (postId) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const { error: deleteError } = await supabase
        .from("posts")
        .delete()
        .eq("id", postId)
        .eq("user_id", user.id);

      if (deleteError) throw deleteError;

      await loadPosts();
    } catch (err) {
      setError(err.message || "Unable to delete this message.");
    }
  };

  return (
    <section className="christmas-wall" id="christmas-wall">
      <div className="wall-heading">
        <span className="section-eyebrow">
          <Sparkles size={16} /> SPREAD THE JOY
        </span>

        <h2>The Christmas Wall</h2>

        <p>
          A place to share love, appreciation and Christmas wishes
          with the people who make life special.
        </p>
      </div>

      <div className="wall-content">

        {/* MESSAGE COMPOSER */}
        {user ? (
          <form className="wall-compose" onSubmit={publishPost}>
            <div className="compose-heading">
              <div className="compose-icon">
                <Gift size={22} />
              </div>

              <div>
                <h3>Share your Christmas message</h3>
                <p>Your words could make someone's day brighter.</p>
              </div>
            </div>

            <label htmlFor="wall-name">Your name</label>

            <input
              id="wall-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={50}
              required
            />

            <label htmlFor="wall-message">Your message</label>

            <textarea
              id="wall-message"
              placeholder="Write your Christmas wishes, blessings or appreciation..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={500}
              rows={4}
              required
            />

            <div className="compose-footer">
              <span>{message.length}/500 characters</span>

              <button
                type="submit"
                className="publish-button"
                disabled={submitting}
              >
                {submitting ? "Publishing..." : "Publish message"}
                <Send size={16} />
              </button>
            </div>
          </form>
        ) : (
          <div className="wall-compose">
            <div className="compose-heading">
              <div className="compose-icon">
                <Gift size={22} />
              </div>

              <div>
                <h3>Join the conversation</h3>
                <p>Sign in to publish greetings, like and comment.</p>
              </div>
            </div>

            <a href="#join" className="publish-button">
              Sign in to JoyLink <Send size={16} />
            </a>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 15px",
              margin: "15px 0",
              background: "#fff0ee",
              color: "#9b2c2c",
              borderRadius: "8px",
              fontSize: "14px"
            }}
          >
            {error}
          </div>
        )}

        {/* COMMUNITY FEED */}
        <div className="wall-feed-heading">
          <h3>Community Greetings</h3>
          <span>{posts.length} messages</span>
        </div>

        <div className="wall-posts">

          {loading && (
            <div className="wall-empty">
              <p>Loading community greetings...</p>
            </div>
          )}

          {!loading && posts.map((post) => (
            <article className="wall-post" key={post.id}>
              <div className="post-top">
                <div className="post-avatar">
                  {post.name.charAt(0).toUpperCase()}
                </div>

                <div className="post-author">
                  <strong>{post.name}</strong>
                  <span>
                    {new Date(post.date).toLocaleString()}
                  </span>
                </div>

                {user?.id === post.user_id && (
                  <button
                    className="delete-post"
                    type="button"
                    onClick={() => deletePost(post.id)}
                    aria-label="Delete your post"
                    title="Delete your post"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <p className="post-message">{post.message}</p>

              <div className="post-actions">
                <button
                  type="button"
                  className={post.liked ? "post-action liked" : "post-action"}
                  onClick={() => toggleLike(post)}
                >
                  <Heart
                    size={17}
                    fill={post.liked ? "currentColor" : "none"}
                  />
                  {post.likes} Likes
                </button>

                <span className="post-action">
                  <MessageCircle size={17} />
                  {post.comments.length} Comments
                </span>

                <button
                  type="button"
                  className="post-action"
                  onClick={() => sharePost(post)}
                >
                  <Share2 size={17} />
                  Share
                </button>
              </div>

              {/* COMMENTS */}
              <div className="post-comments">
                {post.comments.map((comment) => (
                  <div className="wall-comment" key={comment.id}>
                    <MessageCircle size={14} />
                    <span>
                      <strong>{comment.name}: </strong>
                      {comment.text}
                    </span>
                  </div>
                ))}

                {user && (
                  <form
                    className="comment-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      addComment(post.id);
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      value={commentInputs[post.id] || ""}
                      onChange={(event) =>
                        setCommentInputs((current) => ({
                          ...current,
                          [post.id]: event.target.value
                        }))
                      }
                      maxLength={200}
                    />

                    <button type="submit" aria-label="Post comment">
                      <Send size={16} />
                    </button>
                  </form>
                )}
              </div>
            </article>
          ))}

          {!loading && posts.length === 0 && !error && (
            <div className="wall-empty">
              <Gift size={30} />
              <h3>Be the first to spread some joy!</h3>
              <p>Share a Christmas message with the community.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ChristmasWall;
