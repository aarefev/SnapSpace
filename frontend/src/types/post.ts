export type Post = {
    id: number;
    author: string;
    caption: string | null;
    createdAt: string;
    imageUrl: string;
    hashtags: string[];
    likesCount: number;
    likedByMe: boolean;
};
