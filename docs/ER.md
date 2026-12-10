# Veritabanı ER diyagramı

Şema: `prisma/schema.prisma`. Tablolar ve aralarındaki ilişkiler:

```mermaid
erDiagram
    User ||--o{ Membership : "üye olur"
    Guild ||--o{ Membership : "üyeleri"
    User ||--o{ Guild : "kurar"
    Guild ||--o{ Quest : "kartları"
    User |o--o{ Quest : "üstlenir"
    User ||--o{ Quest : "oluşturur"
    Quest ||--o{ Review : "incelenir"
    User ||--o{ Review : "inceler"
    User ||--o{ XpLog : "puan kazanır"
    Quest |o--o{ XpLog : "kaynağı"
    Challenge |o--o{ XpLog : "kaynağı"
    User ||--o{ UserBadge : "kazanır"
    Badge ||--o{ UserBadge : "verilir"
    User ||--o{ FocusSession : "odaklanır"
    Quest |o--o{ FocusSession : "için"
    User ||--o{ Challenge : "tanımlar (yönetici)"
    Challenge ||--o{ ChallengeCompletion : "tamamlanır"
    User ||--o{ ChallengeCompletion : "tamamlar"

    User {
        string id PK
        string name
        string handle UK
        string email UK
        string passwordHash
        Role role "PLAYER veya ADMIN"
        GuildClass guildClass
        int xp
        int currentStreak
        int longestStreak
        date lastActiveOn
    }
    Guild {
        string id PK
        string slug UK
        string name
        int stone
        int wood
        int mortar
        int hp
        string ownerId FK
    }
    Membership {
        string id PK
        string userId FK
        string guildId FK
        Rank rank
    }
    Quest {
        string id PK
        string guildId FK
        string title
        QuestType type
        QuestStatus status
        int points
        string assigneeId FK
        string creatorId FK
        int rewardXp
        datetime completedAt
    }
    Review {
        string id PK
        string questId FK
        string reviewerId FK
        ReviewStatus status
    }
    XpLog {
        string id PK
        string userId FK
        ActionType action
        int amount
        string questId FK
        string challengeId FK
        datetime createdAt
    }
    Badge {
        string id PK
        string slug UK
        string name
        BadgeRule rule
        int threshold
    }
    UserBadge {
        string id PK
        string userId FK
        string badgeId FK
        datetime earnedAt
    }
    FocusSession {
        string id PK
        string userId FK
        string questId FK
        int minutes
    }
    Challenge {
        string id PK
        string title
        ActionType action
        int target
        int xpReward
        datetime startsAt
        datetime endsAt
        string createdById FK
    }
    ChallengeCompletion {
        string id PK
        string userId FK
        string challengeId FK
    }
```

| Tablo | Ne tutar |
| --- | --- |
| User | Oyuncu ve yönetici hesapları, toplam XP ve seri |
| Guild | Lonca (takım) ve kalesinin kaynakları |
| Membership | Kim hangi loncada, hangi rütbede |
| Quest | Görev kartları ve durumları |
| Review | Kartın sahibi dışındaki üyenin onayı |
| XpLog | Puan geçmişi: her kazanılan puan bir satır |
| Badge | Rozet tanımı ve otomatik kontrol koşulu |
| UserBadge | Kim hangi rozeti ne zaman kazandı |
| FocusSession | Odak (Pomodoro) oturumları |
| Challenge | Yöneticinin açtığı süreli görevler |
| ChallengeCompletion | Kim hangi görevi tamamladı |
