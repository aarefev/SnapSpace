package org.snapspace.controller;

import org.snapspace.dto.PostResponse;
import org.snapspace.entity.Post;
import org.snapspace.service.PostService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public List<PostResponse> getFeed(
            @AuthenticationPrincipal UserDetails user) {

        String username = user == null ? null : user.getUsername();

        return postService.getFeed(username);
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getImage(@PathVariable Long id) {
        Post post = postService.getById(id);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        post.getImageContentType()))
                .body(post.getImageData());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse createPost(
            Authentication authentication,
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "caption", required = false)
            String caption,
            @RequestParam(value = "hashtags", required = false)
            String hashtags) {

        return postService.createPost(
                authentication.getName(),
                caption,
                image,
                hashtags
        );
    }

    @PostMapping("/{id}/likes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addLike(@PathVariable Long id,
                        @AuthenticationPrincipal UserDetails user) {

        postService.addLike(id, user.getUsername());
    }

    @DeleteMapping("/{id}/likes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeLike(@PathVariable Long id,
                           @AuthenticationPrincipal UserDetails user) {

        postService.removeLike(id, user.getUsername());
    }

    @GetMapping("/{id}/likes")
    public List<String> getLikedUsers(@PathVariable Long id) {

        return postService.getLikedUsernames(id);
    }


    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePost(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {

        postService.deletePost(id, user.getUsername());
    }


}
