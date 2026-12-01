
package org.snapspace.dto;

import java.time.Instant;
import java.util.List;

public record PostResponse(
        Long id,
        String author,
        String caption,
        Instant createdAt,
        String imageUrl,
        List<String> hashtags,
        long likesCount,
        boolean likedByMe
) {
    public PostResponse(Long id, String author, String caption, Instant createdAt) {
        this(id, author, caption, createdAt,
                "/api/posts/" + id + "/image",
                List.of(), 0, false);
    }
}
