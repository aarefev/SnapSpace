package org.snapspace.service;

import org.snapspace.dto.PostResponse;
import org.snapspace.entity.Hashtag;
import org.snapspace.entity.Post;
import org.snapspace.entity.User;
import org.snapspace.repository.HashtagRepository;
import org.snapspace.repository.PostRepository;
import org.snapspace.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.*;

@Service
public class PostService {

    private record LikeStats(long count, boolean likedByMe) {
    }

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final HashtagRepository hashtagRepository;

    public PostService(PostRepository postRepository,
                       UserRepository userRepository,
                       HashtagRepository hashtagRepository) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.hashtagRepository = hashtagRepository;
    }


    public List<PostResponse> getFeed(String username) {

        List<PostResponse> posts = postRepository.findFeed();

        if (posts.isEmpty()) {
            return posts;
        }

        Map<Long, List<String>> hashtags = new HashMap<>();

        for (Object[] row : postRepository.findFeedHashtags()) {
            Long postId = (Long) row[0];
            String name = (String) row[1];

            hashtags.computeIfAbsent(postId, _ -> new ArrayList<>()).add(name);
        }

        Map<Long, LikeStats> likes = new HashMap<>();

        for (Object[] row : postRepository.findFeedLikeStats(username)) {
            Long postId = (Long) row[0];
            long count = ((Number) row[1]).longValue();
            boolean likedByMe = ((Number) row[2]).longValue() > 0;

            likes.put(postId, new LikeStats(count, likedByMe));
        }

        return posts.stream().map(post -> {

            LikeStats stats = likes.get(post.id());

            return new PostResponse(
                    post.id(),
                    post.author(),
                    post.caption(),
                    post.createdAt(),
                    post.imageUrl(),
                    hashtags.getOrDefault(post.id(), List.of()),
                    stats.count(),
                    stats.likedByMe()
            );
        }).toList();
    }

    public Post getById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Пост не найден"));
    }

    @Transactional
    public PostResponse createPost(String username, String caption,
                                   MultipartFile image, String hashtags) {

        String type = image.getContentType();

        if (image.isEmpty() || type == null ||
                !(type.equals("image/jpeg") ||
                        type.equals("image/png") ||
                        type.equals("image/webp"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Допускаются только изображения в формате JPEG, PNG и WebP"
            );
        }

        if (caption != null && caption.length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Описание слишком длинное"
            );
        }

        List<String> names = Arrays.stream(
                        (hashtags == null ? "" : hashtags).split(","))
                .map(String::trim)
                .map(s -> s.startsWith("#") ? s.substring(1) : s)
                .map(s -> s.toLowerCase())
                .filter(s -> !s.isBlank())
                .distinct()
                .toList();

        if (names.size() > 10 || names.stream().anyMatch(
                s -> s.length() > 50 || !s.matches("[\\p{L}\\p{N}_]+"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Некорректные хэштеги");
        }

        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Пользователь не найден"));

        try {
            Post post = new Post(
                    author, caption, image.getBytes(), type
            );

            for (String name : names) {
                Hashtag hashtag = hashtagRepository.findByName(name)
                        .orElseGet(() ->
                                hashtagRepository.save(new Hashtag(name)));

                post.getHashtags().add(hashtag);
            }

            postRepository.save(post);

            return new PostResponse(
                    post.getId(),
                    author.getUsername(),
                    post.getCaption(),
                    post.getCreatedAt(),
                    "/api/posts/" + post.getId() + "/image",
                    names,
                    0,
                    false
            );

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Не удалось прочитать изображение", e);
        }
    }

    @Transactional
    public void addLike(Long postId, String username) {

        Post post = getById(postId);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Пользователь не найден"));

        post.getLikedBy().add(user);
    }

    @Transactional
    public void removeLike(Long postId, String username) {

        Post post = getById(postId);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Пользователь не найден"));

        post.getLikedBy().remove(user);
    }

    public List<String> getLikedUsernames(Long postId) {

        if (!postRepository.existsById(postId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Пост не найден");
        }

        return postRepository.findLikedUsernames(postId);
    }


    @Transactional
    public void deletePost(Long id, String username) {
        Post post = getById(id);

        if (!post.getAuthor().getUsername().equals(username)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Вы можете удалять только свои публикации"
            );
        }

        postRepository.delete(post);
    }


}
