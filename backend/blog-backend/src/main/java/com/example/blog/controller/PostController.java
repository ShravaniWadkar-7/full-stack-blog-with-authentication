package com.example.blog.controller;

import com.example.blog.model.Post;
import com.example.blog.model.User;
import com.example.blog.repository.PostRepository;
import com.example.blog.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class PostController {

    private final PostRepository posts;
    private final UserRepository users;

    public PostController(PostRepository posts, UserRepository users) {
        this.posts = posts;
        this.users = users;
    }

    public record PostRequest(
            @NotBlank @Size(max = 255) String title,
            @NotBlank String content,
            boolean published
    ) {}

    public record PostResponse(
            Long id,
            String title,
            String content,
            boolean published,
            String author
    ) {}

    private PostResponse toResponse(Post post) {
        return new PostResponse(
                post.getId(),
                post.getTitle(),
                post.getContent(),
                post.isPublished(),
                post.getAuthor().getName()
        );
    }

    private Post findOwnedPost(Long id, Principal principal) {
        return posts.findByIdAndAuthor_Email(id, principal.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Post not found"));
    }

    @PostMapping("/posts")
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse create(
            @Valid @RequestBody PostRequest request,
            Principal principal) {

        User author = users.findByEmail(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED));

        Post post = new Post();
        post.setTitle(request.title());
        post.setContent(request.content());
        post.setPublished(request.published());
        post.setAuthor(author);

        return toResponse(posts.save(post));
    }

    @GetMapping("/posts")
    public List<PostResponse> listPublished() {
        return posts.findByPublishedTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/posts/{id}")
    public PostResponse getPublished(@PathVariable Long id) {
        Post post = posts.findById(id)
                .filter(Post::isPublished)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Post not found"));

        return toResponse(post);
    }

    @GetMapping("/my-posts")
    public List<PostResponse> myPosts(Principal principal) {
        return posts.findByAuthor_Email(principal.getName()).stream()
                .map(this::toResponse)
                .toList();
    }

    @PutMapping("/posts/{id}")
    public PostResponse update(
            @PathVariable Long id,
            @Valid @RequestBody PostRequest request,
            Principal principal) {

        Post post = findOwnedPost(id, principal);
        post.setTitle(request.title());
        post.setContent(request.content());
        post.setPublished(request.published());

        return toResponse(posts.save(post));
    }

    @DeleteMapping("/posts/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Principal principal) {
        posts.delete(findOwnedPost(id, principal));
    }
}