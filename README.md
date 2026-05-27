# To-Do List — программный комплекс (ВКР)

Клиент–серверная система учёта списков дел и задач.

| Каталог | Стек |
|---------|------|
| `backend/` | Java 17, Spring Boot 3, MyBatis, MySQL |
| `react/` | React, Vite |
| `ToDoList/` | React Native (Android) |

## Запуск (кратко)

**Backend:** `cd backend` → `.\mvnw.cmd spring-boot:run` (порт 8080, БД `to_do_list`).

**Web:** `cd react` → `npm install` → `npm run dev` → настроить `src/config.js`.

**Mobile:** `cd ToDoList` → `npm install` → указать IP сервера в `App.tsx` → `npm run android`.

Подробности — в пояснительной записке, раздел 3.

## Исходный код (ПРИЛОЖЕНИЕ 3)

https://github.com/shijianlanren/to-do-list

- `backend/` — сервер  
- `react/` — веб-приложение  
- `ToDoList/` — мобильное приложение (Android)
