package com.parksmart.service;

import com.parksmart.dto.Dtos.NotificationDto;
import com.parksmart.model.Notification;
import com.parksmart.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service @RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository repo;

    @Transactional
    public void push(String type, String title, String message) {
        Notification n = new Notification();
        n.setType(type); n.setTitle(title); n.setMessage(message);
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> recent() {
        return repo.findTop20ByOrderByCreatedAtDesc().stream().map(Mapper::notification).toList();
    }

    @Transactional
    public List<NotificationDto> markAllRead() {
        repo.findAll().stream().filter(n -> !n.isRead()).forEach(n -> n.setRead(true));
        return recent();
    }
}
