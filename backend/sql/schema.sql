DROP DATABASE IF EXISTS scrapbucks_db;
CREATE DATABASE scrapbucks_db;
USE scrapbucks_db;

CREATE TABLE Users (
  user_id   INT AUTO_INCREMENT PRIMARY KEY,
  display_name      VARCHAR(100)  NOT NULL,
  email             VARCHAR(100)  NOT NULL UNIQUE,
  password_hash     VARCHAR(255)  NOT NULL,
  profile_photo     VARCHAR(100)  NULL DEFAULT NULL,
  pfp_cloudinary_id VARCHAR(255) NULL DEFAULT NULL,
  rating            DECIMAL(3,2)  NOT NULL DEFAULT 0.00,

  CHECK (rating BETWEEN 0.00 AND 5.00)
);

CREATE TABLE Posts (
    post_id   INT AUTO_INCREMENT PRIMARY KEY, 
    price            DECIMAL (10,2) NOT NULL,
    description      VARCHAR(1000)  NOT NULL,
    
    -- location
    address_line      VARCHAR(255) NOT NULL,
    city                VARCHAR(100) NOT NULL,
    state               VARCHAR(50) NOT NULL,
    zip_code             VARCHAR(10) NOT NULL,
    latitude            DECIMAL(10, 8) NOT NULL,
    longitude          DECIMAL(11, 8) NOT NULL,

    pickup_notes     VARCHAR(300)   NOT NULL,
    delivery_instruction ENUM('pickup outside', 'knock please') NOT NULL,

    has_driver       BOOLEAN        NOT NULL DEFAULT FALSE,
    is_picked_up     BOOLEAN        NOT NULL DEFAULT FALSE,
    posted_by        INT            NOT NULL,
    post_status ENUM('active', 'expired', 'archived') NOT NULL DEFAULT 'active',   
    expires_at DATETIME NULL,
    FOREIGN KEY (posted_by) REFERENCES Users(user_id),
    driver_id        INT,
    FOREIGN KEY (driver_id) REFERENCES Users(user_id)

);

-- Weak entity depends on Post
CREATE TABLE TimeAvailable (
    time_id         INT      NOT NULL,  -- weak attribute
    post_id         INT      NOT NULL,  -- pk from post (strong entity)
    day_of_week     INT      NOT NULL, 
    start_time      TIME     NOT NULL,    
    end_time        TIME     NOT NULL,
    PRIMARY KEY (post_id, time_id),
    FOREIGN KEY (post_id) REFERENCES Posts(post_id) ON DELETE CASCADE
);

-- Weak entity depends on Post
CREATE TABLE PostPhotos (
    post_id INT NOT NULL,
    photo_order INT NOT NULL DEFAULT 0,
    photo_url VARCHAR(2048) NOT NULL,
    cloudinary_public_id VARCHAR(255) NOT NULL,
    PRIMARY KEY (post_id, photo_order),
    FOREIGN KEY (post_id) REFERENCES Posts(post_id) ON DELETE CASCADE
);

CREATE TABLE DriverLocations (
    driver_location_id   INT AUTO_INCREMENT PRIMARY KEY, 
    latitude             DECIMAL(10,8)    NOT NULL,
    longitude            DECIMAL(11,8)    NOT NULL,
    updated_at           TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    driver_id            INT              NOT NULL,
    FOREIGN KEY (driver_id) REFERENCES Users(user_id) 

);

CREATE TABLE RecyclingLocations (
     -- id scrapbucks database creates
    recycling_location_id   INT AUTO_INCREMENT PRIMARY KEY,
    -- calRecycle's ID eperated with '|' and uppercase for consistency
    calrecycle_id           VARCHAR(100)       NOT NULL UNIQUE, 
    -- name of the CRV recycling place
    facility_name           VARCHAR(200)       NOT NULL, 
    
    zip_code                VARCHAR(10)         NOT NULL,
    CONSTRAINT check_us_zip
        CHECK (zip_code REGEXP '^[0-9]{5}(-[0-9]{4})?$'),
    latitude                DECIMAL(10,8)    NOT NULL,
    longitude               DECIMAL(11,8)    NOT NULL,
    city                    VARCHAR(100)     NOT NULL,
    recycle_address         VARCHAR(255)     NOT NULL,
    phone                   VARCHAR(30),
    is_active               BOOLEAN          NOT NULL DEFAULT TRUE, -- False when a location not part of CalRecycle data 
    source_updated_at       DATETIME         NULL, -- check if calRecycle provides this data
    last_synced_at          DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP, -- when the system last checked CalRecycle
    created_at              DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP, 
    updated_at              DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP -- changes the time to the time when the row is updated

);

CREATE TABLE PickupRequests (
  request_id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  collector_id INT NOT NULL,
  request_status ENUM('pending', 'accepted', 'declined', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (post_id) REFERENCES Posts(post_id) ON DELETE CASCADE,
  FOREIGN KEY (collector_id) REFERENCES Users(user_id) ON DELETE CASCADE,

  UNIQUE (post_id, collector_id)
);

CREATE TABLE Reviews (
    review_id   INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(50)        NOT NULL,
    notes       VARCHAR(300)       NOT NULL, -- description
    num_stars   INT                NOT NULL,
    created_by  INT                NOT NULL,
    FOREIGN KEY (created_by) REFERENCES Users(user_id),
    for_user    INT                NOT NULL,
    FOREIGN KEY (for_user) REFERENCES Users(user_id),
    CHECK (created_by <> for_user) -- prevents users from reviewing themselves
);

-- Weak Entity Set depends on Post
CREATE TABLE Messages (
    message_id       INT           NOT NULL,
    has_driver       BOOLEAN       NOT NULL,
    is_read          BOOLEAN       NOT NULL,
    time_sent        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    post_id          INT           NOT NULL,
    message_text     VARCHAR(1000) NOT NULL,
    PRIMARY KEY (message_id, post_id),
    FOREIGN KEY (post_id) REFERENCES Posts(post_id) ON DELETE CASCADE
);
