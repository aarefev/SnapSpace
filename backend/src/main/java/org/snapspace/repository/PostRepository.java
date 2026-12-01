
package org.snapspace.repository;

import org.snapspace.dto.PostResponse;
import org.snapspace.entity.Post;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    @Query("""
            SELECT new org.snapspace.dto.PostResponse(
                p.id, p.author.username, p.caption, p.createdAt
            )
            FROM Post p
            ORDER BY p.createdAt DESC, p.id DESC
            """)
    List<PostResponse> findFeed();

    @Query("""
            SELECT p.id, h.name
            FROM Post p JOIN p.hashtags h
            ORDER BY p.id, h.name
            """)
    List<Object[]> findFeedHashtags();

    @Query("""
            SELECT p.id, COUNT(u),
                   SUM(CASE WHEN u.username = :username THEN 1 ELSE 0 END)
            FROM Post p LEFT JOIN p.likedBy u
            GROUP BY p.id
            """)
    List<Object[]> findFeedLikeStats(@Param("username") String username);

    @Query("""
            SELECT u.username
            FROM Post p JOIN p.likedBy u
            WHERE p.id = :postId
            ORDER BY u.username
            """)
    List<String> findLikedUsernames(@Param("postId") Long postId);
}
