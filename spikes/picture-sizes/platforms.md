# Picture sizes on social platforms

Fetched 2026-12-25. All sizes are width x height in pixels.

Marks used:
- **opened**: I opened the official page. Quotes come from it (mostly through a page-to-text tool).
- **snippet only**: I saw only a search summary. Not a source. Check before use.
- **not stated**: the pages I saw do not say. It does not mean "no".

## Summary

| Place | Recommended | Minimum | Ratio | Max file | Formats | Animated GIF | Source |
|---|---|---|---|---|---|---|---|
| LinkedIn profile cover | 1584 x 396 | not stated | 4:1 | under 8 MB | JPG, PNG | **No GIF at all** | opened |
| LinkedIn Page cover | 1512 x 256 | 1512 x 256 | about 5.9:1 | 3 MB | PNG, JPEG | Not accepted (not listed) | opened |
| LinkedIn feed image | 1080 wide | 552 x 276 | 3:1 to 4:5 | 5 MB and 100 MB (two pages) | GIF, JPEG, PNG, WEBP | Accepted. **Animation not officially confirmed** | opened |
| LinkedIn link preview | 1200 x 627 | 1200 x 627 | 1.91:1 | 5 MB | not stated | not stated | opened |
| X header | 1500 x 500 | not stated | 3:1 | not stated for header | JPG, PNG, GIF | No | snippet only (403) |
| Facebook Page cover | 851 x 315 (for fast loading) | 400 x 150 | see note | under 100 KB suggested | JPG, PNG | not stated | opened |
| Facebook profile picture | 320 x 320 | not stated | 1:1, shown as circle | not stated | PNG advised for text | not stated | opened |
| YouTube banner | 2560 x 1440 | 2048 x 1152 | 16:9 | 6 MB | not stated | not stated | opened |
| Instagram feed | 1080 wide | not clear (see note) | 1.91:1 to 3:4 | not stated | not stated | not stated | snippet only |
| Instagram story | 1080 x 1920 (ad guide) | 600 x 1067 (ad guide) | 9:16 | not stated | not stated | not stated | snippet only |
| Open Graph (Facebook) | 1200 x 630 | 200 x 200 | 1.91:1 | 8 MB | not stated | not stated | opened |
| GitHub social preview | 1280 x 640 | 640 x 320 | 2:1 | under 1 MB | PNG, JPG, GIF | not stated | opened |

## LinkedIn: personal profile cover

URL: https://www.linkedin.com/help/linkedin/answer/a568217 (opened; page says "Last updated: 2 months ago")
- "1584 (w) x 396 (h) pixels (recommended)"
- "JPG or PNG file"
- "Lesser than 8MB"
- "If your cover image appears blurry or pixelated, please choose an image with a larger file size."
- "How your image appears may change based on the size of your web browser window and screen resolution"
- The user can crop, move and resize the cover after upload.

GIF: https://www.linkedin.com/help/linkedin/answer/a564109 (opened; "Last updated: 3 months ago")
- "GIFs are not supported on profile or background photos"

Avatar overlap and mobile crop: **no official pixel numbers found.** Third-party claims (snippet only) disagree widely:
- Avatar area, bottom left: from about 200 x 200 up to 568 x 264.
- Mobile crop: some say the sides are cut (middle 840 px, or about 60% of width, stays). Others say top and bottom are cut (about 15% or 22%).
- Third-party pages: https://www.waalaxy.com/blog/linkedin-platform-knowledge/linkedin-cover-photo-size , https://usevisuals.com/blog/linkedin-banner-size-safe-zones-guide , https://aireplybee.com/blog/linkedin-cover-image-size (I did not open them; the figures above come from one combined search summary).

## LinkedIn: company Page cover

URL: https://www.linkedin.com/help/linkedin/answer/a563309 (opened, raw HTML also checked; "Last updated: 4 months ago")
- Table row: Page, Cover image, minimum "1512 (w) x 256 (h) pixels", recommended "1512 (w) x 256 (h) pixels"
- Logo: minimum 268 x 268, recommended "400 (w) x 400 (h) pixels"
- "All images must be PNG or JPEG files and have a maximum size of 3MB."
- "To achieve the best image resolution, use the recommended dimensions and choose a high-resolution JPEG instead of a PNG file."
- "Your cover image might be adjusted to fit the screen, which might trim the image horizontally or vertically."
- "You should place key details away from the edges of your cover photo, especially in the lower-right corner."

Other numbers seen, not used:
- 4200 x 700 in a search summary of this same page. The raw page fetched today has no "4200".
- 1128 x 191 in many third-party articles and in LinkedIn's Landing Pages help (https://www.linkedin.com/help/linkedin/answer/a417335 , snippet only, different product).

## LinkedIn: image in a feed post

URL: https://www.linkedin.com/help/linkedin/answer/a527229 (opened; "Last updated: 4 weeks ago")
- "Photo must be at least 552 (w) x 276 (h) pixels, but we recommend 1080 (w) pixels to better connect with your audience."
- "The photo's aspect ratio can range from 3:1 to 4:5 (width:height)."
- "If the ratio is larger, the image will be centered and cropped to fit the max ratio."
- "The size limit for an upload is 5 MB."
- "You can upload a maximum of 20 photos in a multi-photo post."
- Multi-photo posts can crop images to fit the layout.
- This page does not list formats or mention GIF.

URL: https://www.linkedin.com/help/linkedin/answer/a564109 (opened; "Last updated: 3 months ago")
- Format table ticks GIF, JPEG, PNG and WEBP on desktop, iOS and Android.
- "The file size cannot exceed 100 MB."
- "The maximum resolution for images is 36 mega pixels."
- "The limit for a GIF is 500 frames or 36,152,320 pixels."

URL: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/images-api?view=li-lms-2026-06 (opened; updated_at 2026-06-24). This is for apps that post through the API, not for manual upload.
- "JPG, GIF, and PNG formats"
- "GIF format supports up to 250 frames"
- "Images with less than 36,152,320 pixels."

**Conflicts:** file size 5 MB vs 100 MB; GIF frames 500 (help) vs 250 (API). The pixel number is ambiguous: it may mean per frame, or all frames added together. My own arithmetic if it is the total: about 132 frames at 840 x 324, about 80 frames at 1080 x 417. To be safe: under 5 MB, at most 250 frames, and width x height x frames under 36,152,320.

**Does a GIF move in a feed post?** No page I opened says it does, or that it does not. These official lines are about other places, so do not use them for feed posts:
- Profile media (https://www.linkedin.com/help/linkedin/answer/a1516731 , "Last updated: 4 years ago"): ".gif – this doesn’t support animation, however the first frame will be extracted"
- Video uploader (https://www.linkedin.com/help/linkedin/answer/a554001 , "Last updated: 2 years ago"): "Our video platform doesn't accommodate for animated GIFs at this time."
- Ads (in a521928 below): "Animated GIF images must be 300 frames or shorter"

Old user articles say GIFs play in posts (third party, snippet only): https://www.linkedin.com/pulse/grab-more-attention-animated-gifs-linkedin-bruce-colthart-

### LinkedIn link preview and profile photo (extra)

- https://www.linkedin.com/help/linkedin/answer/a521928 (opened; "Last updated: 3 years ago"): "Max file size: 5 MB", "Minimum image dimensions: 1200 (w) x 627 (h) pixels", "Recommended ratio: 1.91:1".
- https://www.linkedin.com/help/linkedin/answer/a549049 (opened; "Last updated: 2 years ago"): profile photo "between 400 (w) x 400 (h) pixels and 7680 (w) x 4320 (h) pixels", "File type must be PNG or JPG.", "We don’t support GIFs.", "Maximum file size is 8MB."

## X: profile header

All three help pages returned HTTP 403. **Everything here is snippet only.**
- https://help.x.com/en/managing-your-account/how-to-customize-your-profile : header 1500 x 500, avatar 400 x 400; JPG, PNG, GIF accepted; animated GIFs do not work for header or profile images.
- https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo : 2 MB limit for profile photos. No header limit seen. 
- Snippet only, page not identified: about 60 px can be cut at the top and bottom of the header.
- GIF in a normal post (https://help.x.com/en/using-x/posting-gifs-and-pictures): not read.

## Facebook: Page cover and profile picture

URL: https://www.facebook.com/help/125379114252045 (opened, served in Thai; no date shown, footer "© 2026 Meta")
- Cover minimum: "ต้องมีขนาดกว้าง 400 พิกเซลและสูง 150 พิกเซลเป็นอย่างต่ำ" (at least 400 x 150)
- Fast loading: "ไฟล์ sRGB JPG ที่กว้าง 851 พิกเซล สูง 315 พิกเซล และมีขนาดน้อยกว่า 100 กิโลไบท์" (sRGB JPG, 851 x 315, under 100 KB)
- Desktop layout "อัตราส่วนกว้างยาว 16:9"; mobile "อัตราส่วนกว้างยาว 2.4:1". Note: 851 x 315 is about 2.7:1, so it does not match the 16:9 text. The page may be old.
- Mobile overlap: "รูปโปรไฟล์จะซ้อนทับรูปภาพหน้าปกประมาณ 40 พิกเซลเมื่อดูบนอุปกรณ์มือถือ" (avatar covers about 40 px)
- Part of the left side is hidden by the avatar, and the cover may be cropped on some screens.
- Profile picture: upload 320 x 320; "ถูกครอบตัดเป็นวงกลม" (cropped to a circle).
- "คุณอาจได้ผลลัพธ์ที่ดีขึ้นโดยใช้ไฟล์ PNG กับรูปโปรไฟล์และรูปภาพหน้าปกที่มีโลโก้หรือข้อความของคุณ" (PNG may look better for logos or text)
- Personal profile cover: I did not open a separate official page for it.

URL: https://www.facebook.com/help/121317464722113 (opened, Thai, no date)
- "อัพโหลดไฟล์สกุล JPEG, BMP, PNG, GIF หรือ TIFF" (photo formats include GIF; general photo upload, not covers)
- "อัพโหลดรูปภาพที่มีขนาดต่ำกว่า 15 MB" (under 15 MB)
- "ไฟล์ PNG ที่ใหญ่เกิน 1 MB อาจมีพิกเซลแตก" (PNG over 1 MB may look pixelated)

GIF in a Page post: Meta business help (https://en-gb.facebook.com/business/help/1006874066021923 , snippet only) says a GIF file can be attached to a Page post, and treats GIFs in ads like video.

## YouTube: channel banner

URL: https://support.google.com/youtube/answer/10456525?hl=en&co=GENIE.Platform%3DDesktop (opened; no date seen; the text I got was cut off near the end)
- "Minimum dimension for upload: 2048 x 1152 px with an aspect ratio of 16:9."
- "Recommended dimension (especially for TV): 2560 x 1440 px."
- "At the minimum dimension, the safe area for text and logos: 1235 x 338 px."
- "File size: 6 MB or smaller."
- "Images should accommodate the entire screen for larger devices but will get cropped on certain views and devices."
- GIF for the banner: not stated. The "no animated GIFs" line on this page is for the profile picture only.
- Moving banners are a separate video feature: "You can add a looping video banner to the top of your channel page in place of a static banner image." I did not check who can use it.

## Instagram: feed and story

- https://help.instagram.com/1631821640426723/ : the article body needs JavaScript and did not load. The page's own description tag (opened) says: "we make sure to upload it at the best quality resolution possible (up to 1080x1080 pixels)".
- Snippet only, same page: one summary says images over 1080 wide are scaled down and those under 320 are enlarged to 320; another says it advises at least 1080 wide. So the minimum is not clear. Ratio 1.91:1 to 3:4 (1080 x 566 to 1080 x 1440).
- **Conflict (snippet only):** https://help.instagram.com/488619974671134 still gives 4:5 (1080 x 1350) as the tallest. Meta's API reference (https://developers.secure.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media) gives 4:5 to 1.91:1, JPEG, 8 MB, width up to 1440.
- Story: **no official size found for normal (not ad) stories.** Meta's story ad guide (https://www.facebook.com/business/help/2222978001316177 , snippet only): 1080 x 1920, minimum 600 x 1067.
- GIF: no official statement found on uploading a .gif to feed or story.

## Open Graph link preview and GitHub social preview

URL: https://developers.facebook.com/docs/sharing/webmasters/images/ (opened; no date)
- "Use images that are at least 1200 x 630 pixels for the best display on high resolution devices."
- "The minimum allowed image dimension is 200 x 200 pixels."
- 600 x 315 is the minimum for the large preview.
- "Try to keep your images as close to 1.91:1 aspect ratio as possible to display the full image in Feed without any cropping."
- "The size of the image file must not exceed 8 MB."
- GIF: not stated.

URL: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview (opened; no date)
- "Your image should be a PNG, JPG, or GIF file under 1 MB in size."
- "we recommend a size of at least 640 by 320 pixels (1280 by 640 pixels for best display)."
- "We support PNG images with transparency." A solid background is advised if unsure.
- Animation: not stated.

## Sharpness and recompression

- LinkedIn profile cover: if blurry, use "a larger file size" (a568217).
- LinkedIn Page: "high-resolution JPEG instead of a PNG file" (a563309).
- Facebook: PNG may look better for text and logos, but the other page warns about PNG over 1 MB.
- Instagram: scales width down to 1080 (snippet only).
- **Does uploading at 2x help? No official source found for any platform.** It can only be tested by uploading both and comparing.
- No official page I saw gives advice for pixel art.

## For reference: the current 840 x 324 output

My own arithmetic. 840 x 324 is about 2.59:1.
- It fits LinkedIn's feed ratio range, but is narrower than the recommended 1080.
- It does not match the LinkedIn profile cover (4:1) or Page cover (about 5.9:1), and is smaller than both.

## What I could not confirm

1. Whether an animated GIF plays in a LinkedIn feed post (personal or Page). A test upload would answer it.
2. Official pixel numbers for the LinkedIn avatar overlap and mobile crop.
3. Which LinkedIn feed limit applies: 5 MB or 100 MB, 250 or 500 frames, and whether the 36,152,320 pixel limit is per frame or for all frames together.
4. All X numbers (help pages returned 403).
5. Instagram feed ratio (3:4 or 4:5), normal story size, and GIF upload.
6. Whether GIFs animate on a Facebook cover, YouTube banner, GitHub social preview or Open Graph preview.
7. Facebook personal profile cover size.
8. Whether 2x upload gives a sharper result anywhere.
