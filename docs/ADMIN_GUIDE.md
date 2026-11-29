# Ecoway Content Administration

## Links
- Storefront: https://yahyahassan.github.io/ecoway-commerce/#/
- Admin route (not linked from the storefront navigation): https://yahyahassan.github.io/ecoway-commerce/#/admin

## Architecture
- Catalogue source of truth: `src/data/products.json`.
- Product images: `public/assets/products/<folder>/images/`.
- Frontend: React + Vite, hosted as a static site on GitHub Pages.
- Deployment: `.github/workflows/deploy.yml` builds and publishes after commits to `main`.
- Admin uses GitHub Contents API to update product data and upload image files into the repository. The deployment workflow publishes the new catalogue after a successful commit.
- The admin token is entered by the operator and held only in page memory. It is not committed or stored in Local Storage.

## Admin setup
1. Create a fine-grained personal access token restricted to repository `yahyahassan/ecoway-commerce`.
2. Grant **Contents: Read and write**.
3. Open the admin URL and enter the token.
4. Edit product fields, choose one of the three top-level groups, toggle product visibility, and enable/disable individual gallery images.
5. To add an image, select **رفع صورة إلى GitHub**. The image is uploaded into that product's image folder. Then press **حفظ ونشر التغييرات** to update the catalogue JSON.
6. A successful save creates a commit on `main`, which triggers the Pages deployment workflow.

## Compatibility rules
- Missing `isActive` means visible; `isActive: false` hides a product.
- Missing image `enabled` means visible; `enabled: false` hides an image without deleting its file.
- Hidden products and images can be re-enabled.
- The three main groups are `general-cleaning`, `personal-care`, and `gifts`. Legacy category values are mapped to a starting group and can be corrected from Admin.

## Limits and future production work
- GitHub Pages serves static files and does not run server-side application code.
- A public repository does not grant anonymous write access. Admin writes require a GitHub token with repository Contents write permission.
- The token is not embedded in the JavaScript bundle or persisted, but it remains a credential during the active browser session.
- Before multi-user production, replace this temporary browser-entered token with server-side GitHub App/OAuth authorization and role-based access control.
