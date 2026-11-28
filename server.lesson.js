import express from 'express'

const app = express()

// Лог показывает, какие запросы действительно дошли до сервера.
app.use((req, res, next) => {
  const allowdOrigin = 'http://localhost:5173';

  res.set('Access-Control-Allow-Origin', allowdOrigin);
  res.set('Access-Control-Allow-Methods', 'GET,POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  if (req.get('Origin') === allowdOrigin && req.method === 'OPTIONS') {
  }
  return res.sendStatus(500);
  console.log(req.method, req.originalUrl, 'Origin:', req.get('Origin') ?? '—')
  next() // передаём запрос следующему обработчику
})

// 

// Превращает JSON-тело запроса в JS-объект req.body.
app.use(express.json())

// Проверка запуска сервера. Никакой БД этот обработчик не использует.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Начальные данные одинаковы у всех студентов при каждом запуске Node.
const users = [
  { id: 1, name: 'Anna', online: true },
  { id: 2, name: 'Max', online: false },
  { id: 3, name: 'Kate', online: true },
]
let nextUserId = 4 // id для следующего созданного игрока

app.get('/api/users', async (req, res) => {
  // Учебная задержка, чтобы увидеть «Загрузка…» на фронтенде.
  // Таймер завершает Promise через 800 мс; await ждёт его завершения.
  // Другие запросы Node продолжает обрабатывать. Эту строку можно убрать.
  await new Promise(resolve => setTimeout(resolve, 800))

  // Параметры после ? помогают показать ошибку и пустой список.
  if (req.query.mode === 'error') {
    return res.status(500).json({ error: 'Учебная ошибка сервера' })
  }
  if (req.query.mode === 'empty') {
    return res.json([]) // успешный ответ, но игроков нет
  }

  res.json(users) // Express отправляет массив как JSON со статусом 200
})

app.post('/api/users', (req, res) => {
  // Если тело отсутствует или не разобрано как JSON, берём пустой объект.
  const { name } = req.body ?? {}

  // Сначала проверяем тип, чтобы безопасно вызвать строковый метод trim().
  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Имя должно содержать минимум 2 символа' })
  }

  // ++ выдаёт текущий id, затем увеличивает счётчик.
  const user = { id: nextUserId++, name: name.trim(), online: false }
  users.push(user) // запись только в память сервера, не в БД
  res.status(201).json(user) // 201: ресурс создан, возвращаем его вместе с id
})

// Неизвестный маршрут, в том числе OPTIONS до настройки CORS.
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' })
})

// Четыре аргумента обозначают обработчик ошибок Express.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON' })
  }

  console.error(error)
  res.status(500).json({ error: 'Внутренняя ошибка сервера' })
})

// Каждый студент запускает API на своём компьютере, на одном и том же порту.
app.listen(3000, '127.0.0.1', (error) => {
  // Например, порт уже занят прежним server.js: сообщаем об ошибке запуска.
  if (error) {
    console.error('Не удалось запустить учебный API:', error.message)
    process.exitCode = 1
    return
  }
  console.log('Учебный API: http://127.0.0.1:3000/api/users')
})
