
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  UserCheck,
  UserRound,
  Search,
  Check,
  X,
  Clock,
  UserMinus,
  LoaderCircle,
  CalendarDays,
  Eye,
  ArrowLeft
} from "lucide-react";

import { supabase } from "./supabaseClient";
import "./Connections.css";

function Connections({ session }) {
  const user = session?.user;

  const [members, setMembers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("discover");
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError("");

    try {
      const [membersResult, requestsResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, display_name, avatar_url, created_at")
          .order("display_name", { ascending: true }),

        supabase
          .from("friend_requests")
          .select("*")
          .order("created_at", { ascending: false })
      ]);

      if (membersResult.error) throw membersResult.error;
      if (requestsResult.error) throw requestsResult.error;

      setMembers(membersResult.data || []);
      setRequests(requestsResult.data || []);

    } catch (err) {
      setError(err.message || "Unable to load member connections.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selectedMember) return;

    const updatedMember = members.find(
      (member) => member.id === selectedMember.id
    );

    if (updatedMember) {
      setSelectedMember(updatedMember);
    }
  }, [members]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedMember(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (!user) return null;

  const incomingRequests = requests.filter(
    (request) =>
      request.receiver_id === user.id &&
      request.status === "pending"
  );

  const outgoingRequests = requests.filter(
    (request) =>
      request.sender_id === user.id &&
      request.status === "pending"
  );

  const acceptedRequests = requests.filter(
    (request) => request.status === "accepted"
  );

  const getMember = (memberId) =>
    members.find((member) => member.id === memberId);

  const getOtherMember = (request) => {
    const otherId =
      request.sender_id === user.id
        ? request.receiver_id
        : request.sender_id;

    return getMember(otherId);
  };

  const isConnected = (memberId) =>
    acceptedRequests.some(
      (request) =>
        (request.sender_id === user.id &&
          request.receiver_id === memberId) ||
        (request.sender_id === memberId &&
          request.receiver_id === user.id)
    );

  const getConnectionRequest = (memberId) =>
    requests.find(
      (request) =>
        (
          request.sender_id === memberId &&
          request.receiver_id === user.id
        ) ||
        (
          request.sender_id === user.id &&
          request.receiver_id === memberId
        )
    );

  const sendRequest = async (memberId) => {
    setBusyId(memberId);
    setError("");
    setNotice("");

    try {
      const relatedRequests = requests.filter(
        (request) =>
          (
            request.sender_id === user.id &&
            request.receiver_id === memberId
          ) ||
          (
            request.sender_id === memberId &&
            request.receiver_id === user.id
          )
      );

      const activeRequest = relatedRequests.find(
        (request) =>
          request.status === "pending" ||
          request.status === "accepted"
      );

      if (activeRequest) {
        throw new Error("A connection request already exists.");
      }

      for (const oldRequest of relatedRequests) {
        const { error: deleteError } = await supabase
          .from("friend_requests")
          .delete()
          .eq("id", oldRequest.id);

        if (deleteError) throw deleteError;
      }

      const { error: insertError } = await supabase
        .from("friend_requests")
        .insert({
          sender_id: user.id,
          receiver_id: memberId,
          status: "pending"
        });

      if (insertError) throw insertError;

      setNotice("Your connection request has been sent.");
      await loadData();

    } catch (err) {
      setError(err.message || "Unable to send connection request.");
    } finally {
      setBusyId("");
    }
  };

  const respondToRequest = async (requestId, status) => {
    setBusyId(requestId);
    setError("");
    setNotice("");

    try {
      const { error: updateError } = await supabase
        .from("friend_requests")
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq("id", requestId);

      if (updateError) throw updateError;

      setNotice(
        status === "accepted"
          ? "Connection request accepted."
          : "Connection request declined."
      );

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to update the request.");
    } finally {
      setBusyId("");
    }
  };

  const removeRequest = async (requestId) => {
    setBusyId(requestId);
    setError("");
    setNotice("");

    try {
      const { error: deleteError } = await supabase
        .from("friend_requests")
        .delete()
        .eq("id", requestId);

      if (deleteError) throw deleteError;

      setNotice("Connection request removed.");
      await loadData();

    } catch (err) {
      setError(err.message || "Unable to remove the connection.");
    } finally {
      setBusyId("");
    }
  };

  const filteredMembers = members.filter((member) => {
    if (member.id === user.id) return false;

    const name = member.display_name || "JoyLink Member";

    return name.toLowerCase().includes(search.toLowerCase());
  });

  const discoverMembers = filteredMembers.filter(
    (member) => !isConnected(member.id)
  );

  const connectedMembers = acceptedRequests
    .map((request) => getOtherMember(request))
    .filter(Boolean);

  const formatMemberDate = (date) => {
    if (!date) return "Membership date unavailable";

    return new Date(date).toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const openProfile = (member) => {
    setSelectedMember(member);
  };

  const closeProfile = () => {
    setSelectedMember(null);
  };

  const memberCard = (member, label = "JOYLINK MEMBER") => {
    const request = getConnectionRequest(member.id);
    const connected = isConnected(member.id);

    const outgoing =
      request?.sender_id === user.id &&
      request?.status === "pending";

    const incoming =
      request?.receiver_id === user.id &&
      request?.status === "pending";

    return (
      <div className="connection-card" key={member.id}>

        <button
          className="connection-profile-trigger"
          onClick={() => openProfile(member)}
          aria-label={`View ${member.display_name || "JoyLink Member"}'s profile`}
        >
          <div className="connection-avatar">
            {member.avatar_url ? (
              <img
                src={member.avatar_url}
                alt={member.display_name || "Member"}
              />
            ) : (
              <UserRound size={35} />
            )}
          </div>

          <h3>{member.display_name || "JoyLink Member"}</h3>

          <span className="connection-member-label">
            {label}
          </span>

          <span className="connection-view-profile">
            <Eye size={14} />
            View Profile
          </span>
        </button>

        {connected ? (
          <button
            className="connection-status-button connected"
            disabled
          >
            <UserCheck size={16} />
            Connected
          </button>
        ) : outgoing ? (
          <button
            className="connection-status-button pending"
            onClick={() => removeRequest(request.id)}
            disabled={busyId === request.id}
          >
            <Clock size={16} />
            {busyId === request.id ? "Please wait..." : "Cancel Request"}
          </button>
        ) : incoming ? (
          <button
            className="connection-status-button pending"
            onClick={() => setActiveTab("requests")}
          >
            <Clock size={16} />
            Respond to Request
          </button>
        ) : (
          <button
            className="connection-action-button"
            onClick={() => sendRequest(member.id)}
            disabled={busyId === member.id}
          >
            {busyId === member.id ? (
              <LoaderCircle size={16} />
            ) : (
              <UserPlus size={16} />
            )}

            {busyId === member.id ? "Sending..." : "Add Connection"}
          </button>
        )}

      </div>
    );
  };

  const selectedRequest = selectedMember
    ? getConnectionRequest(selectedMember.id)
    : null;

  const selectedConnected = selectedMember
    ? isConnected(selectedMember.id)
    : false;

  const selectedOutgoing =
    selectedRequest?.sender_id === user.id &&
    selectedRequest?.status === "pending";

  const selectedIncoming =
    selectedRequest?.receiver_id === user.id &&
    selectedRequest?.status === "pending";

  return (
    <section className="connections-section" id="connections">

      <div className="connections-container">

        <div className="connections-heading">

          <span className="connections-eyebrow">
            GROW YOUR JOYLINK COMMUNITY
          </span>

          <h2>Member Connections</h2>

          <p>
            Discover people, build meaningful connections and
            share the joy together.
          </p>

        </div>

        <div className="connections-summary">

          <div className="connection-summary-item">
            <Users size={23} />
            <div>
              <strong>{connectedMembers.length}</strong>
              <span>Connections</span>
            </div>
          </div>

          <div className="connection-summary-item">
            <UserPlus size={23} />
            <div>
              <strong>{incomingRequests.length}</strong>
              <span>New Requests</span>
            </div>
          </div>

          <div className="connection-summary-item">
            <Clock size={23} />
            <div>
              <strong>{outgoingRequests.length}</strong>
              <span>Pending Requests</span>
            </div>
          </div>

        </div>

        <div className="connections-tabs">

          <button
            className={activeTab === "discover" ? "active" : ""}
            onClick={() => setActiveTab("discover")}
          >
            <Search size={17} />
            Discover
          </button>

          <button
            className={activeTab === "requests" ? "active" : ""}
            onClick={() => setActiveTab("requests")}
          >
            <UserPlus size={17} />
            Requests

            {incomingRequests.length > 0 && (
              <span className="connection-count">
                {incomingRequests.length}
              </span>
            )}
          </button>

          <button
            className={activeTab === "connected" ? "active" : ""}
            onClick={() => setActiveTab("connected")}
          >
            <UserCheck size={17} />
            My Connections
          </button>

        </div>

        {error && (
          <p className="connections-error" role="alert">
            {error}
          </p>
        )}

        {notice && (
          <p className="connections-success" role="status">
            {notice}
          </p>
        )}

        {loading ? (
          <div className="connections-loading">
            <LoaderCircle size={30} className="profile-spinner" />
            <p>Loading JoyLink members...</p>
          </div>
        ) : (
          <>

            {/* DISCOVER */}

            {activeTab === "discover" && (
              <div className="connections-content">

                <div className="connections-search">
                  <Search size={19} />

                  <input
                    type="search"
                    placeholder="Search JoyLink members..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <div className="connections-grid">

                  {discoverMembers.length > 0 ? (
                    discoverMembers.map((member) =>
                      memberCard(member)
                    )
                  ) : (
                    <p className="connections-empty">
                      No members found. Try another search.
                    </p>
                  )}

                </div>
              </div>
            )}

            {/* REQUESTS */}

            {activeTab === "requests" && (
              <div className="connections-content">

                <h3 className="connections-subheading">
                  Incoming Requests
                </h3>

                {incomingRequests.length > 0 ? (
                  <div className="connections-grid">

                    {incomingRequests.map((request) => {
                      const member = getMember(request.sender_id);

                      if (!member) return null;

                      return (
                        <div className="connection-card" key={request.id}>

                          {memberCard(member, "WANTS TO CONNECT")}

                          <div className="connection-request-actions">

                            <button
                              className="connection-action-button"
                              onClick={() =>
                                respondToRequest(request.id, "accepted")
                              }
                              disabled={busyId === request.id}
                            >
                              <Check size={16} />
                              Accept
                            </button>

                            <button
                              className="connection-decline-button"
                              onClick={() =>
                                respondToRequest(request.id, "declined")
                              }
                              disabled={busyId === request.id}
                            >
                              <X size={16} />
                              Decline
                            </button>

                          </div>

                        </div>
                      );
                    })}

                  </div>
                ) : (
                  <p className="connections-empty">
                    You have no new connection requests.
                  </p>
                )}

                <h3 className="connections-subheading outgoing-heading">
                  Sent Requests
                </h3>

                {outgoingRequests.length > 0 ? (
                  <div className="connections-grid">

                    {outgoingRequests.map((request) => {
                      const member = getMember(request.receiver_id);

                      if (!member) return null;

                      return (
                        <div className="connection-card" key={request.id}>

                          {memberCard(member, "REQUEST SENT")}

                          <button
                            className="connection-status-button pending"
                            onClick={() => removeRequest(request.id)}
                            disabled={busyId === request.id}
                          >
                            <X size={16} />
                            Cancel Request
                          </button>

                        </div>
                      );
                    })}

                  </div>
                ) : (
                  <p className="connections-empty">
                    You have not sent any pending requests.
                  </p>
                )}

              </div>
            )}

            {/* MY CONNECTIONS */}

            {activeTab === "connected" && (
              <div className="connections-content">

                <h3 className="connections-subheading">
                  My Connections
                </h3>

                <div className="connections-grid">

                  {connectedMembers.length > 0 ? (
                    connectedMembers.map((member) => (
                      <div className="connection-card" key={member.id}>

                        {memberCard(member, "YOUR CONNECTION")}

                        <button
                          className="connection-remove-button"
                          onClick={() => {
                            const request = getConnectionRequest(member.id);

                            if (request) {
                              removeRequest(request.id);
                            }
                          }}
                          disabled={busyId === getConnectionRequest(member.id)?.id}
                        >
                          <UserMinus size={16} />
                          Remove Connection
                        </button>

                      </div>
                    ))
                  ) : (
                    <p className="connections-empty">
                      You haven't connected with anyone yet.
                      Discover members and start connecting!
                    </p>
                  )}

                </div>
              </div>
            )}

          </>
        )}

      </div>

      {/* PUBLIC MEMBER PROFILE */}

      {selectedMember && (
        <div
          className="member-profile-overlay"
          onClick={closeProfile}
        >

          <div
            className="member-profile-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-profile-name"
          >

            <button
              className="member-profile-close"
              onClick={closeProfile}
              aria-label="Close profile"
            >
              <X size={22} />
            </button>

            <button
              className="member-profile-back"
              onClick={closeProfile}
            >
              <ArrowLeft size={16} />
              Back to Connections
            </button>

            <div className="member-profile-content">

              <div className="member-profile-avatar">

                {selectedMember.avatar_url ? (
                  <img
                    src={selectedMember.avatar_url}
                    alt={selectedMember.display_name || "JoyLink Member"}
                  />
                ) : (
                  <UserRound size={65} />
                )}

              </div>

              <span className="member-profile-eyebrow">
                JOYLINK COMMUNITY MEMBER
              </span>

              <h2 id="member-profile-name">
                {selectedMember.display_name || "JoyLink Member"}
              </h2>

              <div className="member-profile-info">

                <div className="member-profile-info-item">
                  <CalendarDays size={19} />
                  <div>
                    <span>Member Since</span>
                    <strong>
                      {formatMemberDate(selectedMember.created_at)}
                    </strong>
                  </div>
                </div>

                <div className="member-profile-info-item">
                  <Users size={19} />
                  <div>
                    <span>Connection Status</span>

                    <strong>
                      {selectedConnected
                        ? "Connected"
                        : selectedOutgoing
                          ? "Request Sent"
                          : selectedIncoming
                            ? "Request Received"
                            : "Not Connected"}
                    </strong>
                  </div>
                </div>

              </div>

              <div className="member-profile-actions">

                {selectedConnected ? (
                  <button
                    className="connection-status-button connected"
                    disabled
                  >
                    <UserCheck size={17} />
                    You are Connected
                  </button>
                ) : selectedOutgoing ? (
                  <button
                    className="connection-status-button pending"
                    onClick={() => removeRequest(selectedRequest.id)}
                    disabled={busyId === selectedRequest.id}
                  >
                    <Clock size={17} />
                    Cancel Connection Request
                  </button>
                ) : selectedIncoming ? (
                  <button
                    className="connection-action-button"
                    onClick={() => {
                      closeProfile();
                      setActiveTab("requests");
                    }}
                  >
                    <Check size={17} />
                    Respond to Request
                  </button>
                ) : (
                  <button
                    className="connection-action-button"
                    onClick={() => sendRequest(selectedMember.id)}
                    disabled={busyId === selectedMember.id}
                  >
                    {busyId === selectedMember.id ? (
                      <LoaderCircle size={17} />
                    ) : (
                      <UserPlus size={17} />
                    )}

                    {busyId === selectedMember.id
                      ? "Sending Request..."
                      : "Add Connection"}
                  </button>
                )}

              </div>

              <p className="member-profile-footer">
                Share the Joy. Connect the World.
              </p>

            </div>

          </div>

        </div>
      )}

    </section>
  );
}

export default Connections;
