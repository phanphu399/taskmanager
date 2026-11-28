package com.nhom3.task_manage.server.patterns.observer;

import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.patterns.observer.Observer;

import java.util.List;

public interface Subject {
    void attach(Observer observer);
    void detach(Observer observer);
    void notifyObservers(List<Notification> notifications);
}