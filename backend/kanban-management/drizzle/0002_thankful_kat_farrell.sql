CREATE TABLE `division_messages` (
	`id` varchar(36) NOT NULL,
	`division_id` varchar(36) NOT NULL,
	`sender_id` varchar(36) NOT NULL,
	`content` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `division_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` DROP FOREIGN KEY `users_division_id_divisions_id_fk`;
--> statement-breakpoint
ALTER TABLE `division_messages` ADD CONSTRAINT `division_messages_division_id_divisions_id_fk` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `division_messages` ADD CONSTRAINT `division_messages_sender_id_users_id_fk` FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
CREATE INDEX `idx_division_messages_division_created` ON `division_messages` (`division_id`,`created_at`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_division_id_divisions_id_fk` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE restrict ON UPDATE restrict;