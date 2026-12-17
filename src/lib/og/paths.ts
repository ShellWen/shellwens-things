export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630

export const ogHomeId = () => 'index'
export const ogBlogId = () => 'blog'
export const ogCategoryId = (categoryId: string) => `blog/${categoryId}`
export const ogPostId = (categoryId: string, slug: string) => `blog/${categoryId}/${slug}`
export const ogPageId = (slug: string) => slug
