ALTER TABLE `artworks`
  ADD COLUMN `originalArtworkId` VARCHAR(191) NULL,
  ADD INDEX `artworks_originalArtworkId_idx` (`originalArtworkId`),
  ADD CONSTRAINT `artworks_originalArtworkId_fkey`
    FOREIGN KEY (`originalArtworkId`) REFERENCES `artworks` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;
