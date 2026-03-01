CREATE TABLE quizzes (
                         id BIGSERIAL PRIMARY KEY,
                         title VARCHAR(200) NOT NULL,
                         description VARCHAR(500),
                         duration INT NOT NULL,
                         status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
                         created_by BIGINT NOT NULL,
                         CONSTRAINT fk_quiz_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE questions (
                           id BIGSERIAL PRIMARY KEY,
                           quiz_id BIGINT NOT NULL,
                           question_text VARCHAR(1000) NOT NULL,
                           option_a VARCHAR(500) NOT NULL,
                           option_b VARCHAR(500) NOT NULL,
                           option_c VARCHAR(500) NOT NULL,
                           option_d VARCHAR(500) NOT NULL,
                           correct_option VARCHAR(1) NOT NULL,
                           CONSTRAINT fk_question_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
);
