import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'wild'>

/** Newest first. */
const newest = (a: Post, b: Post) => Date.parse(b.data.date) - Date.parse(a.data.date)

export const wildPosts = async () => (await getCollection('wild')).sort(newest)
export const addressOf = (post: Post) => `/wild/${post.id}/`
