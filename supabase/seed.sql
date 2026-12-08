-- AI VIDEO MASTERY - Initial Seed Data

-- 1. Roles
INSERT INTO public.roles (name, description, permissions) VALUES
  ('customer', 'Standard creator & business customer', '["view_public","use_app_features","create_orders","manage_own_projects"]'),
  ('admin', 'Platform administrator', '["manage_content","manage_orders","manage_users","manage_permissions","configure_ai"]'),
  ('super_admin', 'Full platform owner', '["*"]')
ON CONFLICT (name) DO NOTHING;

-- 2. Categories (11 Prompt Categories + Service/Tutorial/Blog Categories)
INSERT INTO public.categories (name, slug, type, description, icon, sort_order) VALUES
  ('Google Flow / Veo Prompts', 'google-flow-veo', 'prompt', 'Precision camera & motion prompts tuned for Google Flow and Veo.', 'film', 1),
  ('Cinematic Video Prompts', 'cinematic-video', 'prompt', 'Anamorphic lighting, depth-of-field, and film-grade direction prompts.', 'clapperboard', 2),
  ('Product Advertisement Prompts', 'product-advertisement', 'prompt', 'High-converting e-commerce & product showcase motion prompts.', 'shopping-bag', 3),
  ('Business Commercial Prompts', 'business-commercial', 'prompt', 'Corporate, SaaS, restaurant, and local brand commercial scripts & scenes.', 'briefcase', 4),
  ('YouTube Shorts Prompts', 'youtube-shorts', 'prompt', '9:16 vertical high-retention hook and pacing prompts.', 'play-square', 5),
  ('TikTok Prompts', 'tiktok', 'prompt', 'Fast-cut viral social video and transition prompts.', 'smartphone', 6),
  ('Instagram Reels Prompts', 'instagram-reels', 'prompt', 'Aesthetic lifestyle, fashion, and brand Reel prompts.', 'instagram', 7),
  ('Storytelling Prompts', 'storytelling', 'prompt', 'Multi-scene narrative arcs with consistent character & mood cues.', 'book-open', 8),
  ('Animation Prompts', 'animation', 'prompt', '3D Pixar-style, anime, and stylized motion graphics prompts.', 'wand-2', 9),
  ('AI Image Prompts', 'ai-image', 'prompt', 'Keyframes, thumbnails, posters, and brand visual prompts.', 'image', 10),
  ('Realistic Photography Prompts', 'realistic-photography', 'prompt', 'Photorealistic editorial, food, and architectural lighting prompts.', 'camera', 11),
  ('Business Video Ads', 'business-video-ads', 'service', 'Full-service custom commercial and social ad production.', 'megaphone', 12),
  ('Creative Production', 'creative-production', 'service', 'Voice-over, thumbnails, branding, editing, and design services.', 'palette', 13)
ON CONFLICT (slug) DO NOTHING;

-- 3. Feature Permissions (Website vs Android App server-side control)
INSERT INTO public.feature_permissions (feature_key, feature_name, description, category, web_enabled, app_enabled, requires_auth) VALUES
  ('prompt_marketplace_full', 'Full Prompt Marketplace & Full Prompt Copy', 'Access complete prompt text, instructions, example output, and favorites.', 'marketplace', false, true, true),
  ('ai_tools_full_suite', 'Full AI Creator Tools Suite (All 11 Tools)', 'Unlimited access to all 11 AI script, caption, prompt, and calendar generators.', 'ai_tools', false, true, true),
  ('ai_tools_web_preview', 'Limited Free Web AI Preview', 'Try limited free preview generations on the website.', 'ai_tools', true, true, false),
  ('video_ad_order_studio', 'Full Business Video Ad Ordering & File Upload', 'Submit full custom video ad orders with logos and reference uploads.', 'services', false, true, true),
  ('creative_service_orders', 'Creative Services Ordering', 'Order Voice-over, Thumbnails, Logo, Brand Identity, Editing, and Scripts.', 'services', false, true, true),
  ('customer_project_workspace', 'Customer Projects & Deliverables Workspace', 'Manage active creative projects and download completed deliverables.', 'dashboard', false, true, true),
  ('customer_order_tracking', 'Order Status Tracking', 'Track order status milestones from Pending to Delivered.', 'dashboard', true, true, true)
ON CONFLICT (feature_key) DO UPDATE SET
  feature_name = EXCLUDED.feature_name,
  description = EXCLUDED.description;

-- 4. App Settings (Launch: Subscriptions OFF, One-Time Payments OFF)
INSERT INTO public.app_settings (key, value, description, is_public) VALUES
  ('monetization_config', '{"subscriptions_enabled":false,"one_time_payments_enabled":false,"launch_free_access":true,"currency":"USD"}', 'Controls future monetization without paywalling core tools at launch.', true),
  ('ai_provider_config', '{"provider":"unconfigured","model":"gemini-2.5-flash","openai_base_url":"https://api.openai.com/v1","api_key_configured":false}', 'Admin-configurable AI API settings (keys stored via env or server secret).', false),
  ('website_content', '{"hero_title":"Create Better. Create Smarter.","hero_subtitle":"All-in-One AI Video Creation, Master Prompts, Business Video Ads & Creative Tools.","announcement_banner":"Launch Edition: All Core Android App Features Unlocked Free — No Subscription Required"}', 'Website hero & public CMS strings.', true),
  ('app_content', '{"welcome_badge":"Creator Studio Free Launch","featured_banner":"Explore 11 AI Creator Tools & Master Prompts"}', 'Android App home CMS content.', true)
ON CONFLICT (key) DO NOTHING;

-- 5. Initial App Version (APK Download & Update Check)
INSERT INTO public.app_versions (version_name, version_code, apk_url, file_size, sha256, release_notes, min_supported_code, is_mandatory, is_active) VALUES
  ('1.0.0', 1, '/api/apk/download', '24.8 MB', 'pending-release-signing', 'Initial launch of AI VIDEO MASTERY Android App: 11 AI Creator Tools, Full Prompt Marketplace, Business Video Ad Studio, 10 Creative Services, and Project Tracker.', 1, false, true)
ON CONFLICT (version_code) DO NOTHING;

-- 6. Future Subscription Plans (Inactive at Launch)
INSERT INTO public.subscription_plans (code, name, billing_interval, price_cents, currency, features, is_active) VALUES
  ('creator_monthly', 'Creator Pro Monthly', 'monthly', 1900, 'USD', '["Unlimited AI Tools","Priority Video Ad Queue","All Premium Prompt Packs"]', false),
  ('creator_yearly', 'Creator Pro Yearly', 'yearly', 16900, 'USD', '["2 Months Free","Unlimited AI Tools","VIP Ad Production"]', false),
  ('agency_pack', 'Agency One-Time Pack', 'one_time', 4900, 'USD', '["Commercial Prompt Bundle","Brand Kit Templates"]', false)
ON CONFLICT (code) DO NOTHING;

-- 7. Services (Video Ads + 10 Additional Creative Services)
INSERT INTO public.services (title, slug, service_group, tagline, description, deliverables, turnaround_days, starting_price_cents, is_free_quote, icon, features, is_featured, is_app_only, sort_order) VALUES
  ('Business Video Ad Production', 'video-ads', 'video_ad', 'High-converting commercials tailored to your brand.', 'Custom AI-enhanced and professionally directed video ads for products, restaurants, food commercials, clothing brands, real estate, YouTube, and cinematic commercials.', '["4K/1080p Master Video","9:16 & 16:9 Aspect Ratios","Licensed Music & SFX","2 Revision Rounds"]', 4, 0, true, 'film', '["Product Ads","Restaurant & Food Commercials","Clothing & Real Estate","Logo Animations"]', true, true, 1),
  ('AI Voice-over Services', 'voice-over', 'creative', 'Studio-grade multilingual voice narration.', 'Natural, expressive AI and studio-edited voice-overs in English, Sinhala, Tamil, and global languages tuned for commercials, reels, and YouTube.', '["Clean WAV & MP3 Masters","Timed to Video Script","Noise-Free Mastering"]', 2, 0, true, 'mic', '["Commercial Narration","YouTube Documentary","Multi-Language Support"]', true, true, 2),
  ('YouTube Thumbnail Design', 'thumbnail-design', 'creative', 'Click-worthy thumbnails engineered for high CTR.', 'Bold contrast, expressive focal composition, and A/B-ready thumbnail concepts built to stand out in YouTube feeds.', '["2 Thumbnail Concepts","1280x720 PNG + Source","CTR Composition Review"]', 1, 0, true, 'image', '["High-Contrast Typography","Face & Product Cutouts","A/B Variants"]', true, true, 3),
  ('Social Media Post Design', 'social-media-post-design', 'creative', 'Scroll-stopping carousels and promo graphics.', 'Consistent branded posts and multi-slide carousels designed for Instagram, Facebook, LinkedIn, and TikTok.', '["1080x1080 & 1080x1350 Exports","Editable Brand Layout","Caption Hook Suggestions"]', 2, 0, true, 'layout-grid', '["Carousel Decks","Sale Announcements","Story Templates"]', false, true, 4),
  ('Logo Design', 'logo-design', 'creative', 'Memorable modern marks for digital-first brands.', 'Clean vector logo marks, wordmarks, and dark/light variations crafted for apps, creators, and businesses.', '["SVG, PDF, PNG Transparent","Dark & Light Variants","Favicon & App Icon"]', 3, 0, true, 'shapes', '["Vector Source Files","3 Initial Concepts","Color & Monochrome Marks"]', false, true, 5),
  ('Brand Identity Design', 'brand-identity-design', 'creative', 'Complete visual system from typography to palette.', 'Cohesive brand guidelines including color system, typography hierarchy, social kits, and motion intro rules.', '["Brand Guidelines PDF","Color & Font Tokens","Social & Business Kit"]', 5, 0, true, 'sparkles', '["Complete Style Guide","Logo Suite","Social Banners"]', false, true, 6),
  ('Video Editing', 'video-editing', 'creative', 'Retention-focused cuts, motion graphics, and color grading.', 'Fast-paced YouTube edits, Reels, commercial cuts, dynamic captions, sound design, and cinematic LUT grading.', '["Final Export MP4","Animated Captions","Sound Design & Color Grade"]', 3, 0, true, 'scissors', '["Reels & Shorts Cuts","Long-Form YouTube","Motion Graphics"]', true, true, 7),
  ('Product Promotional Graphics', 'product-promotional-graphics', 'creative', 'Studio-style AI product hero visuals & ad banners.', 'Transform basic product photos into studio-lit promotional scenes, e-commerce banners, and launch flyers.', '["Ad Creatives Pack","Hero Product Composites","E-commerce Ready Sizes"]', 2, 0, true, 'shopping-bag', '["Studio Lighting Scenes","Amazon/Shopify Hero Shots","Promo Banners"]', false, true, 8),
  ('AI Image Generation Services', 'ai-image-generation', 'creative', 'Bespoke photorealistic and stylized brand imagery.', 'Art-directed AI visuals with consistent characters, packaging concepts, and campaign key art.', '["Upscaled 4K PNGs","Consistent Style Direction","Commercial Usage Ready"]', 2, 0, true, 'wand-2', '["Custom Art Direction","Character Consistency","Campaign Key Art"]', false, true, 9),
  ('Video Script Writing', 'video-script-writing', 'creative', 'Hook-driven scripts built to convert viewers.', 'Structured commercial, explainer, and YouTube scripts with visual scene cues, voice-over lines, and CTA timing.', '["Scene-by-Scene Script","Voice-Over Timing","Hook Variations"]', 2, 0, true, 'file-text', '["3-Second Scroll Hooks","Visual Shot List","CTA Optimization"]', false, true, 10),
  ('Social Media Content Creation', 'social-media-content-creation', 'creative', 'End-to-end monthly content packs for brands.', 'Coordinated video clips, captions, hashtags, and graphics aligned to your weekly posting calendar.', '["Content Calendar","Short-Form Videos","Captions & Hashtag Sets"]', 5, 0, true, 'calendar', '["Weekly Publishing Plan","Reels + Carousels","Trend Alignment"]', false, true, 11)
ON CONFLICT (slug) DO NOTHING;

-- 8. Portfolio, Tutorials, Blog
INSERT INTO public.portfolio_items (title, slug, category, client_name, duration, description, thumbnail_url, metrics, is_featured) VALUES
  ('Velvet Roast Espresso — 30s Commercial', 'velvet-roast-commercial', 'Restaurant & Food Commercials', 'Velvet Roast Cafe', '0:30', 'Macro steam shots, dark studio lighting, and kinetic typography commercial created with AI Video Mastery studio pipeline.', '/images/portfolio-1.svg', '4.2x ROAS on Meta Ads', true),
  ('NovaPulse Smart Watch Launch', 'novapulse-watch-launch', 'Product Advertisement Videos', 'NovaPulse Tech', '0:25', '3D-style macro product orbit and high-energy launch commercial for TikTok and YouTube Shorts.', '/images/portfolio-2.svg', '320K+ Organic Views', true),
  ('Skyline Villas — Luxury Real Estate', 'skyline-villas-tour', 'Real Estate Videos', 'Skyline Realty', '0:45', 'Golden-hour drone transitions paired with AI voice-over narration and architectural motion captions.', '/images/portfolio-3.svg', '18 Qualified Leads in 7 Days', true),
  ('Kuro Streetwear Autumn Drop', 'kuro-streetwear-drop', 'Clothing Brand Promotions', 'Kuro Apparel', '0:20', 'Fast-cut editorial lookbook with beat-synced glitch transitions and bold brand identity.', '/images/portfolio-4.svg', '3.1% Ad CTR', true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.tutorials (title, slug, category, difficulty, duration, summary, content, cover_image, is_app_only) VALUES
  ('Mastering Camera Motion in Google Flow & Veo', 'mastering-google-flow-veo', 'Google Flow / Veo', 'Beginner', '9 min', 'Learn exact dolly, crane, and lens keywords to eliminate jitter and keep subjects sharp.', 'Step 1: Always define camera movement first (e.g., Slow 35mm dolly-in). Step 2: Anchor lighting temperature and atmospheric depth. Step 3: Lock subject posture before describing background motion.', '/images/tutorial-1.svg', false),
  ('Building High-Converting 15-Second Product Ads', 'high-converting-product-ads', 'Video Ads', 'Intermediate', '12 min', 'Structure a 3-second hook, 7-second problem/solution demo, and 5-second offer CTA.', 'Great video ads follow a strict rhythm: Hook (0-3s), Visual Proof (3-10s), Social Proof & Offer CTA (10-15s). Use our Advertisement Script Generator in the Android app to draft 3 variants in seconds.', '/images/tutorial-2.svg', false),
  ('Consistent Brand Characters Across Multi-Scene Stories', 'consistent-brand-characters', 'Storytelling', 'Advanced', '15 min', 'Use structured character anchors and lighting tokens across 6+ sequential scenes.', 'Maintain a reusable Character DNA block (wardrobe, facial traits, palette, lens) and paste it verbatim into each scene prompt.', '/images/tutorial-3.svg', true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_posts (title, slug, category, excerpt, content, cover_image, read_time) VALUES
  ('Why Mobile-First AI Video Workflows Beat Desktop Clutter', 'mobile-first-ai-video-workflows', 'Creator Strategy', 'How creators script, prompt, and order brand commercials directly from a focused mobile studio.', 'Modern creators need speed. By separating discovery on the web from a dedicated, distraction-free mobile production workspace, teams can move from idea to delivered commercial in days instead of weeks.', '/images/blog-1.svg', '4 min read'),
  ('The Anatomy of a Viral YouTube Shorts & Reels Prompt', 'anatomy-viral-shorts-prompt', 'Prompt Engineering', 'Break down lighting, pacing, and focal anchors that keep viewers watching past second 3.', 'Retention starts in frame one. Combine high-contrast foreground motion with uncluttered backgrounds and explicit aspect-ratio framing.', '/images/blog-2.svg', '6 min read')
ON CONFLICT (slug) DO NOTHING;
