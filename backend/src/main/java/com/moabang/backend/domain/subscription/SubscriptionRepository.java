package com.moabang.backend.domain.subscription;

import com.moabang.backend.domain.category.Category;
import com.moabang.backend.domain.user.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    boolean existsByUserAndCategory(User user, Category category);

    Optional<Subscription> findByUserAndCategory(User user, Category category);

    @EntityGraph(attributePaths = {"category"})
    List<Subscription> findAllByUser(User user);
}