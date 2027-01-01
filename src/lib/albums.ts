import { getCollection, type CollectionEntry } from "astro:content"

type Album = CollectionEntry<"albums">

export type Photo = Album["data"]["photos"][number] & { href?: string }

/** Albums, newest first. */
export async function getAlbums(): Promise<Album[]> {
  return (await getCollection("albums")).sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

/** An album's photos, with "#heading" links pointing into the album's story. */
export function albumPhotos({ id, data: { photos, story } }: Album): Photo[] {
  return photos.map((photo) => {
    if (!photo.link?.startsWith("#")) return { ...photo, href: photo.link }
    if (!story) throw new Error(`Album "${id}": the link "${photo.link}" needs a story`)
    return { ...photo, href: `/blog/${story.slug}${photo.link}` }
  })
}
