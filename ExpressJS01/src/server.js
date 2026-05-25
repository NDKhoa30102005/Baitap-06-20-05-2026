require('dotenv').config();
//import các nguồn cần dùng
const express = require('express'); //commonjs
const configViewEngine = require('./config/viewEngine');
const apiRoutes = require('./routes/api');
const connection = require('./config/database');
const { getHomepage } = require('./controllers/homeController');
const cors = require('cors');
const { seedProductsIfEmpty } = require('./repositories/productRepository');
const { seedUsersIfEmpty } = require('./repositories/userRepository');

const app = express(); //cấu hình app là một express

//cài đặt port, nếu tìm thấy port trong env, không rồi sẽ mặc định 8888
const port = process.env.PORT || 8888;

app.use(cors());//config cors
app.use(express.json()) // //config reg.body cho json
app.use(express.urlencoded({ extended: true })) // for form data

configViewEngine(app);//config template engine

//config route cho view ejs
const webAPI = express.Router();
webAPI.get("/", getHomepage);
app.use('/', webAPI);

//khái báo route cho API
app.use('/v1/api', apiRoutes);

(async () => {
  try {
    //kết nối database using mongoose
    await connection();
    await seedUsersIfEmpty();
    await seedProductsIfEmpty();
    
    // Khởi chạy cron job tự động xác nhận đơn
    const { initOrderCron } = require('./cron/orderCron');
    initOrderCron();

    //lắng nghe port trong env
    app.listen(port, () => {
      console.log(`Backend Nodejs App listening on port ${port}`)
    })
  } catch (error) {
    console.log(">>> Error connect to DB: ", error)
  }
})()
