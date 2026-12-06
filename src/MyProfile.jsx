
import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Save,
  Mail,
  CalendarDays,
  LoaderCircle,
  Camera,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move
} from "lucide-react";

import { supabase } from "./supabaseClient";
import { getProfile, updateProfile } from "./profileService";
import "./MyProfile.css";

function MyProfile({ session }) {
  const user = session?.user;
  const imageRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [imageSize, setImageSize] = useState(null);

  const [zoom, setZoom] = useState(1);
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const data = await getProfile(user.id);

        if (active) {
          setProfile(data);
          setDisplayName(data.display_name || "");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!selectedFile) {
      setPreview("");
      setImageSize(null);
      return;
    }

    const imageUrl = URL.createObjectURL(selectedFile);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setNotice("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please choose a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Your picture must not exceed 2 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setZoom(1);
    setPositionX(50);
    setPositionY(50);
    setImageSize(null);
  };

  const resetAdjustments = () => {
    setZoom(1);
    setPositionX(50);
    setPositionY(50);
  };

  const handlePhotoUpload = async () => {
    if (!selectedFile || !user || !imageRef.current || !imageSize) {
      setError("Please wait for your picture preview to load.");
      return;
    }

    setUploading(true);
    setError("");
    setNotice("");

    try {
      const image = imageRef.current;

      const width = image.naturalWidth;
      const height = image.naturalHeight;

      const cropSize = Math.min(width, height) / zoom;

      const maxLeft = width - cropSize;
      const maxTop = height - cropSize;

      const left = maxLeft * (positionX / 100);
      const top = maxTop * (positionY / 100);

      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to prepare your picture.");
      }

      context.drawImage(
        image,
        left,
        top,
        cropSize,
        cropSize,
        0,
        0,
        512,
        512
      );

      const croppedImage = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Unable to process your picture."));
            }
          },
          "image/jpeg",
          0.92
        );
      });

      const filePath = `${user.id}/avatar`;

      const { error: uploadError } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, croppedImage, {
          upsert: true,
          contentType: "image/jpeg",
          cacheControl: "0"
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("profile-photos")
        .getPublicUrl(filePath);

      const photoUrl = `${publicData.publicUrl}?t=${Date.now()}`;

      const { data: savedProfile, error: profileError } =
        await supabase
          .from("profiles")
          .update({
            avatar_url: photoUrl,
            updated_at: new Date().toISOString()
          })
          .eq("id", user.id)
          .select()
          .single();

      if (profileError) throw profileError;

      setProfile(savedProfile);
      setSelectedFile(null);
      setImageSize(null);
      resetAdjustments();

      setNotice("Your adjusted profile picture has been uploaded successfully.");

    } catch (err) {
      setError(err.message || "Unable to upload your profile picture.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!displayName.trim()) {
      setError("Please enter your display name.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const updatedProfile = await updateProfile(
        user.id,
        displayName
      );

      setProfile(updatedProfile);
      setDisplayName(updatedProfile.display_name);
      setNotice("Your profile has been updated successfully.");

    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <section className="profile-section">
        <div className="profile-card">
          <LoaderCircle className="profile-spinner" size={28} />
          <p>Loading your profile...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="profile-section" id="my-profile">
      <div className="profile-container">

        <div className="profile-heading">
          <span className="profile-eyebrow">
            YOUR JOYLINK ACCOUNT
          </span>

          <h2>My Profile</h2>

          <p>
            Manage your personal information and how others see you.
          </p>
        </div>

        <div className="profile-card">

          <div className="profile-avatar">
            {preview || profile?.avatar_url ? (
              <img
                src={preview || profile.avatar_url}
                alt="Your profile"
                style={
                  preview
                    ? {
                        objectPosition: `${positionX}% ${positionY}%`,
                        transform: `scale(${zoom})`
                      }
                    : {}
                }
              />
            ) : (
              <UserRound size={42} />
            )}
          </div>

          <h3>{displayName || "JoyLink Member"}</h3>

          <span className="profile-member-label">
            JOYLINK MEMBER
          </span>

          <div className="profile-photo-upload">

            <label
              htmlFor="profile-photo"
              className="photo-select-button"
            >
              <Camera size={17} />
              Choose Profile Picture
            </label>

            <input
              id="profile-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              hidden
            />

            <p>JPG, PNG or WEBP. Maximum size: 2 MB.</p>

            {preview && (
              <div className="photo-editor">

                <h4>Adjust Your Picture</h4>

                <p>
                  Position your picture and choose how much of it
                  should appear in your profile.
                </p>

                <div className="photo-editor-preview">
                  <img
                    ref={imageRef}
                    src={preview}
                    alt="Picture adjustment preview"
                    onLoad={(event) => {
                      setImageSize({
                        width: event.currentTarget.naturalWidth,
                        height: event.currentTarget.naturalHeight
                      });
                    }}
                    style={{
                      objectPosition: `${positionX}% ${positionY}%`,
                      transform: `scale(${zoom})`
                    }}
                  />
                </div>

                <div className="photo-control">

                  <label htmlFor="photo-zoom">
                    <ZoomOut size={17} />
                    Zoom
                    <ZoomIn size={17} />
                  </label>

                  <input
                    id="photo-zoom"
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(event) =>
                      setZoom(Number(event.target.value))
                    }
                  />

                  <span>{zoom.toFixed(2)}x</span>
                </div>

                <div className="photo-control">

                  <label htmlFor="photo-horizontal">
                    <Move size={17} />
                    Move Left / Right
                  </label>

                  <input
                    id="photo-horizontal"
                    type="range"
                    min="0"
                    max="100"
                    value={positionX}
                    onChange={(event) =>
                      setPositionX(Number(event.target.value))
                    }
                  />
                </div>

                <div className="photo-control">

                  <label htmlFor="photo-vertical">
                    <Move size={17} />
                    Move Up / Down
                  </label>

                  <input
                    id="photo-vertical"
                    type="range"
                    min="0"
                    max="100"
                    value={positionY}
                    onChange={(event) =>
                      setPositionY(Number(event.target.value))
                    }
                  />
                </div>

                <button
                  type="button"
                  className="photo-reset-button"
                  onClick={resetAdjustments}
                >
                  <RotateCcw size={16} />
                  Reset Adjustments
                </button>

                <button
                  type="button"
                  className="profile-save-button"
                  onClick={handlePhotoUpload}
                  disabled={uploading || !imageSize}
                >
                  {uploading ? (
                    <LoaderCircle size={17} />
                  ) : (
                    <Camera size={17} />
                  )}

                  {uploading ? "Uploading..." : "Save Profile Picture"}
                </button>

              </div>
            )}

          </div>

          <form onSubmit={handleSave} className="profile-form">

            <label htmlFor="profile-name">
              Display name
            </label>

            <input
              id="profile-name"
              type="text"
              value={displayName}
              onChange={(event) =>
                setDisplayName(event.target.value)
              }
              placeholder="Enter your display name"
              maxLength={50}
              required
            />

            <label>Email address</label>

            <div className="profile-information">
              <Mail size={18} />
              <span>{user.email}</span>
            </div>

            <label>Member since</label>

            <div className="profile-information">
              <CalendarDays size={18} />
              <span>
                {new Date(
                  profile?.created_at || user.created_at
                ).toLocaleDateString()}
              </span>
            </div>

            {error && (
              <p className="profile-error" role="alert">
                {error}
              </p>
            )}

            {notice && (
              <p className="profile-success" role="status">
                {notice}
              </p>
            )}

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>
        </div>
      </div>
    </section>
  );
}

export default MyProfile;
