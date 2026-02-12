# Specification

## Summary
**Goal:** Update RingTing to allow signed-out browsing and introduce a TikTok-like centered rectangular feed UI with updated navigation, settings, in-feed actions, and creator profile/stats/create entry points.

**Planned changes:**
- Allow users to browse and watch the feed without signing in; gate like/follow/favorite/comment/create/upload behind sign-in with English prompts when signed out.
- Redesign feed layout to a centered, phone-like rectangular viewing area with modern short-video overlays and a right-side vertical action stack (Follow, Favorite, Like, Comments).
- Replace bottom navigation with a 3-part model: For You (feed), Plus (opens Search with a top search bar), and Profile/Create (with a profile image placeholder when missing).
- Add a top-right “RT” settings control that opens a menu with Help, Contact Us (720-970-4653), and Sign in/Log out depending on auth state.
- Add backend support for authenticated follow/unfollow creators, favorite/unfavorite posts, and commenting on posts, plus queries needed for follow/favorite status and listing comments.
- Expand Profile/Create to include a Statistics entry point (likes/comments received, follower count; viewers as 0 or “Not available yet”) and a prominent RT create button that leads to a file select/camera-to-upload flow and posts via the existing create-post mechanism.

**User-visible outcome:** Users can watch videos without logging in, see a centered rectangular short-video feed with right-side actions, use the new bottom navigation (For You/Search/Profile), open an RT settings menu with help/contact and sign-in/out, and (when signed in) follow creators, favorite posts, comment, view creator stats, and upload/post videos.
