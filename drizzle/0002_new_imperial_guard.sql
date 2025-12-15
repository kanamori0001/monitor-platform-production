ALTER TABLE `offers` ADD `targetRegions` text;--> statement-breakpoint
ALTER TABLE `offers` ADD `targetAgeMin` int;--> statement-breakpoint
ALTER TABLE `offers` ADD `targetAgeMax` int;--> statement-breakpoint
ALTER TABLE `offers` ADD `targetGenders` text;--> statement-breakpoint
ALTER TABLE `offers` ADD `targetOccupations` text;--> statement-breakpoint
ALTER TABLE `offers` ADD `targetInterests` text;--> statement-breakpoint
ALTER TABLE `users` ADD `region` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `age` int;--> statement-breakpoint
ALTER TABLE `users` ADD `gender` enum('male','female','other','prefer_not_to_say');--> statement-breakpoint
ALTER TABLE `users` ADD `occupation` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `interests` text;--> statement-breakpoint
ALTER TABLE `users` ADD `profileCompleted` boolean DEFAULT false NOT NULL;