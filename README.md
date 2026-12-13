# موديلي - نسخة الويب

نسخة الويب من تطبيق موديلي (للآيفون وأي متصفح). الملفات هون **مبنية** من كود التطبيق بمستودع `modeli` (مجلد `app/`)، ما تعدّلها هون.

للتحديث: `cd app && MODELI_WEB=1 npx expo export -p web --output-dir dist` (بدون `MODELI_WEB=1` المسارات بتطلع غلط)، وبعدين انسخ محتوى `dist` لهون مع `404.html` (نسخة من `index.html`) و`.nojekyll`.
الرابط: https://mahmoudalghouty-sudo.github.io/modeli-web/ (لما يجي الدومين بنغيّر `experiments.baseUrl` بـ`app.json`).
