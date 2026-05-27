create table if not exists user (
    id bigint primary key auto_increment,
    username varchar(50) not null unique,
    password varchar(100) not null,
    email varchar(100)
);

create table if not exists list (
    id bigint primary key auto_increment,
    name varchar(100) not null comment '列表名称',
    icon varchar(50) comment '图标名称或类型（如：inbox, megaphone, building等）',
    color varchar(20) comment '颜色代码（如：#007AFF, #FF3B30等）',
    user_id bigint comment '用户ID，null表示系统默认列表，有值表示用户自定义列表',
    is_system_default tinyint(1) default 0 comment '是否为系统默认列表（0-否，1-是）',
    created_at datetime default current_timestamp comment '创建时间',
    updated_at datetime default current_timestamp on update current_timestamp comment '更新时间',
    foreign key (user_id) references user(id) on delete cascade,
    index idx_user_id (user_id),
    index idx_is_system_default (is_system_default)
) comment '列表表';

create table if not exists todo_item (
    id bigint primary key auto_increment,
    list_id bigint not null comment '所属列表ID',
    user_id bigint not null comment '用户ID',
    title varchar(200) not null comment '待办事项标题',
    description text comment '待办事项描述（可选）',
    is_completed tinyint(1) default 0 comment '是否完成（0-未完成，1-已完成）',
    is_starred tinyint(1) default 0 comment '是否收藏（0-未收藏，1-已收藏）',
    priority int default 0 comment '优先级（0-普通，1-低，2-中，3-高）',
    due_date datetime comment '截止日期（可选）',
    completed_at datetime comment '完成时间',
    created_at datetime default current_timestamp comment '创建时间',
    updated_at datetime default current_timestamp on update current_timestamp comment '更新时间',
    foreign key (list_id) references list(id) on delete cascade,
    foreign key (user_id) references user(id) on delete cascade,
    index idx_list_id (list_id),
    index idx_user_id (user_id),
    index idx_is_completed (is_completed),
    index idx_is_starred (is_starred),
    index idx_created_at (created_at)
) comment '待办事项表';

create table if not exists reminder (
    id bigint primary key auto_increment,
    user_id bigint not null comment '用户ID',
    title varchar(200) not null comment '提醒标题',
    description text comment '提醒描述（可选）',
    reminder_time datetime not null comment '提醒时间',
    is_completed tinyint(1) default 0 comment '是否完成（0-未完成，1-已完成）',
    priority int default 0 comment '优先级（0-普通，1-低，2-中，3-高）',
    notification_id varchar(100) comment '通知ID（用于取消通知）',
    created_at datetime default current_timestamp comment '创建时间',
    updated_at datetime default current_timestamp on update current_timestamp comment '更新时间',
    foreign key (user_id) references user(id) on delete cascade,
    index idx_user_id (user_id),
    index idx_reminder_time (reminder_time),
    index idx_is_completed (is_completed)
) comment '提醒表';

create table if not exists user_settings (
    id bigint primary key auto_increment,
    user_id bigint not null unique comment '用户ID',
    daily_notification_enabled tinyint(1) default 1 comment '是否开启每日通知（0-关闭，1-开启）',
    daily_notification_time time default '08:00:00' comment '每日通知时间',
    updated_at datetime default current_timestamp on update current_timestamp comment '更新时间',
    foreign key (user_id) references user(id) on delete cascade
) comment '用户设置表';

create table if not exists tag (
    id bigint primary key auto_increment,
    user_id bigint not null comment '用户ID',
    name varchar(50) not null comment '标签名称',
    color varchar(20) not null comment '标签颜色（如：#007AFF, #FF3B30等）',
    created_at datetime default current_timestamp comment '创建时间',
    updated_at datetime default current_timestamp on update current_timestamp comment '更新时间',
    foreign key (user_id) references user(id) on delete cascade,
    index idx_user_id (user_id),
    unique key uk_user_name (user_id, name)
) comment '标签表';

create table if not exists todo_tag (
    id bigint primary key auto_increment,
    todo_id bigint not null comment '待办事项ID',
    tag_id bigint not null comment '标签ID',
    created_at datetime default current_timestamp comment '创建时间',
    foreign key (todo_id) references todo_item(id) on delete cascade,
    foreign key (tag_id) references tag(id) on delete cascade,
    unique key uk_todo_tag (todo_id, tag_id),
    index idx_todo_id (todo_id),
    index idx_tag_id (tag_id)
) comment '待办事项标签关联表';


