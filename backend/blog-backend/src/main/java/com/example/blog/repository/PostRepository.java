package com.example.blog.repository;

import com.example.blog.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findByPublishedTrue();

    List<Post> findByAuthor_Email(String email);

    Optional<Post> findByIdAndAuthor_Email(Long id, String email);
}