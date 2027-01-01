import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'wild'> | CollectionEntry<'talks'>

/** Newest first. */
const newest = (a: Post, b: Post) => Date.parse(b.data.date) - Date.parse(a.data.date)

export const wildPosts = async () => (await getCollection('wild')).sort(newest)
export const talks = async () => (await getCollection('talks')).sort(newest)
export const addressOf = (post: Post) => post.collection === 'wild' ? `/wild/${post.id}/` : `/talks/${post.id}.html`
