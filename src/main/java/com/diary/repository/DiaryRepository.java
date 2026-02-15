package com.diary.repository;

import com.diary.model.DiaryEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DiaryRepository extends JpaRepository<DiaryEntry, Long> {

    Optional<DiaryEntry> findByDate(LocalDate date);

    @Query("SELECT d.date FROM DiaryEntry d WHERE d.date >= :start AND d.date < :end")
    List<LocalDate> findDatesBetween(@Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT d FROM DiaryEntry d WHERE d.date >= :start AND d.date < :end")
    List<DiaryEntry> findEntriesBetween(@Param("start") LocalDate start, @Param("end") LocalDate end);
}
