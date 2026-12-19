/* ===========================================================
   SERU — أكاديمية سرو: ملف البيانات الوحيد
   كل مسار وكل درس وكل سؤال هنا. لإضافة مسار جديد (زي المسار
   البحري) انسخ الكائن اللي تحت واضبطه — مش محتاج تلمس أي كود.
   =========================================================== */
window.SERU_ACADEMY = {
  version: '2026-12-19',

  tracks: [

    /* ---------------- المسار الأول: طلبة الحقوق ---------------- */
    {
      id: 'law-skills',
      title_ar: 'مهارات قانونية عملية لطلبة الحقوق',
      title_en: 'Practical legal skills for law students',
      level_ar: 'مبتدئ',
      level_en: 'Beginner',
      hours: 3,
      desc_ar: 'ستة دروس قصيرة على الحاجات اللي بتتطلب منك فعليًا أول ما تبدأ تشتغل: عقد، حكم، مذكرة، توكيل، إنذار، ودعوى.',
      desc_en: 'Six short lessons on what you are actually asked to do when you start working: a contract, a judgment, a memorandum, a power of attorney, a notice and a case.',
      lessons: [

        {
          id: 'l1',
          title_ar: 'صياغة عقد بسيط',
          title_en: 'Drafting a simple contract',
          minutes: 20,
          summary_ar: 'العقد تسجيل لاتفاق واضح، مش ورق طويل. الدرس ده بيوريك العناصر اللي مينفعش عقد يخلو منها.',
          summary_en: 'A contract records a clear agreement; it is not long paper. This lesson covers the parts no contract can do without.',
          body_ar: [
            'العقد الناجح مش أطول عقد، هو أوضح عقد. أي بند مبهم بيتحول بعد كده لنزاع، وكل طرف هيفهمه بطريقة تريحه. القاعدة العملية: اكتب كأن واحد مش متخصص هيقرأ العقد بعد سنتين من غير ما يسألك.',
            'أي عقد محتاج خمسة عناصر على الأقل: مين الأطراف، إيه موضوع الاتفاق، إيه المقابل (المبلغ أو الخدمة)، إيه المدة والالتزامات، وإيه اللي يحصل لو حد تأخر أو حب يخرج. وبعدهم بند لحل النزاع وطريقة الإخطار.'
          ],
          body_en: [
            'A good contract is not the longest one, it is the clearest one. An ambiguous clause turns into a dispute later, because each side reads it the way that suits them. Write as if a non-specialist will read it two years from now without asking you anything.',
            'Every contract needs at least five elements: who the parties are, what the subject is, what the consideration is (money or service), the term and the obligations, and what happens if someone is late or wants out. Then a clause on resolving disputes and on how notices are sent.'
          ],
          steps_ar: [
            'اكتب بيانات الطرفين كاملة: الاسم ورقم الهوية أو السجل والعنوان ووسيلة إخطار.',
            'حدد الموضوع بدقة: إيه الشيء أو الخدمة، ووصفه بالتفصيل بدل الكلام العام.',
            'حدد المقابل: المبلغ، طريقة السداد، ومواعيد كل دفعة.',
            'اكتب المدة والالتزامات، وبند واضح للتأخير والإنهاء.',
            'أضف بند لحل النزاع (المحكمة أو التحكيم) وبند للإخطار وعنوانه.',
            'راجع الأرقام والتواريخ، وامضي نسختين، وكل طرف ياخد نسخة أصلية.'
          ],
          steps_en: [
            'Write both parties in full: name, ID or registration number, address and how notices reach them.',
            'Describe the subject precisely, in detail rather than general words.',
            'State the consideration: the amount, the payment method and the date of each payment.',
            'Write the term and the obligations, plus a clear clause for delay and for ending the contract.',
            'Add a dispute clause (court or arbitration) and a notice clause with an address.',
            'Check numbers and dates, sign two copies, and each side keeps an original.'
          ],
          tip_ar: 'أي تعديل بعد التوقيع يتكتب في ملحق موقّع من الطرفين. الاتفاق الشفوي على تعديل بند من أنفع أسباب النزاع.',
          tip_en: 'Any change after signing goes into an annex signed by both sides. A verbal change to a clause is one of the most common sources of disputes.',
          quiz: [
            { q_ar: 'إيه أهم حاجة في وصف موضوع العقد؟', q_en: 'What matters most in describing the subject?',
              o_ar: ['وصف عام مختصر', 'تحديد دقيق للشيء المتفق عليه', 'تركه للعرف'], o_en: ['A short general description', 'A precise definition of what was agreed', 'Leaving it to custom'], a: 1,
              w_ar: 'الوصف الدقيق هو اللي بيمنع الخلاف على إيه اللي اتفق عليه بالظبط.', w_en: 'A precise description is what prevents a dispute about what exactly was agreed.' },
            { q_ar: 'الطرفين عايزين يعدلوا بند بعد التوقيع. الأفضل؟', q_en: 'The parties want to change a clause after signing. Best step?',
              o_ar: ['اتفاق شفوي', 'ملحق مكتوب وموقّع', 'تمزيق العقد الأصلي'], o_en: ['A verbal agreement', 'A written annex signed by both', 'Tearing up the original'], a: 1,
              w_ar: 'الملحق الموقّع بيثبت التعديل وتاريخه، والشفوي بيصعب إثباته.', w_en: 'A signed annex proves the change and its date; a verbal one is hard to prove.' },
            { q_ar: 'فايدة بند حل النزاع؟', q_en: 'What is the use of a dispute clause?',
              o_ar: ['تحديد المحكمة أو التحكيم', 'زيادة الأتعاب', 'إلغاء العقد تلقائيًا'], o_en: ['Fixing the court or the arbitration', 'Raising the fees', 'Cancelling the contract automatically'], a: 0,
              w_ar: 'البند بيحدد المسار اللي هيتعامل بيه الطرفين لو حصل خلاف.', w_en: 'The clause fixes the route the parties take if a dispute arises.' },
            { q_ar: 'العقد بيتعمل منه كام نسخة؟', q_en: 'How many copies of a contract?',
              o_ar: ['نسخة واحدة', 'نسخة لكل طرف', 'تلات نسخ دايمًا'], o_en: ['One copy', 'One for each party', 'Always three'], a: 1,
              w_ar: 'كل طرف لازم يبقى معاه أصل، وإلا الطرف اللي معاه الورقة بس هو اللي يقدر يثبت.', w_en: 'Each side needs an original, otherwise only the holder can prove the terms.' },
            { q_ar: 'إيه اللي بيصعّب إثبات السداد بعد كده؟', q_en: 'What makes payment hard to prove later?',
              o_ar: ['الدفع بتحويل بنكي', 'الدفع كاش من غير إيصال', 'الدفع بشيك مكتمل'], o_en: ['Paying by bank transfer', 'Paying cash without a receipt', 'Paying by a complete cheque'], a: 1,
              w_ar: 'الإيصال أو التحويل بيسيب أثر. الكاش من غير إيصال بيسيب خلاف.', w_en: 'A receipt or a transfer leaves a trace. Cash without a receipt leaves a dispute.' }
          ]
        },

        {
          id: 'l2',
          title_ar: 'قراءة حكم',
          title_en: 'Reading a judgment',
          minutes: 18,
          summary_ar: 'الحكم بيتقري بترتيب معين، والمنطوق هو اللي بيتنفذ. الدرس ده بيوريك تقرأه من غير ما تتوه.',
          summary_en: 'A judgment is read in a fixed order, and the operative part is what gets enforced. This lesson shows you how to read it without getting lost.',
          body_ar: [
            'الحكم بيتقري بالترتيب: الديباجة (المحكمة والدائرة وأرقام القضية والأطراف)، ثم الوقائع، ثم الطلبات، ثم الأسباب، وأخيرًا المنطوق. الترتيب ده مش شكل، هو اللي بيخليك تفهم ليه المحكمة وصلت للنتيجة.',
            'المنطوق هو الجزء اللي بيتنفذ: قضت المحكمة بإيه بالظبط. الأسباب هي اللي بتوريك رد المحكمة على الدفوع، وهي أهم جزء لو بتفكر في طعن أو استئناف.'
          ],
          body_en: [
            'Read a judgment in order: the heading (court, circuit, case numbers, parties), the facts, the claims, the reasons, and finally the operative part. The order is not decoration; it is what makes the outcome understandable.',
            'The operative part is what gets enforced: what the court actually decided. The reasons show the court’s answer to each defence, and they matter most if you are considering an appeal.'
          ],
          steps_ar: [
            'اقرأ الديباجة وحدد المحكمة والدائرة ورقم القضية وسنة القيد.',
            'اقرأ الطلبات عشان تعرف إيه اللي كان مطلوب من المحكمة بالظبط.',
            'اقرأ الوقائع بسرعة، ووقّف عند الأسباب: كل دفع ورد المحكمة عليه.',
            'اكتب المنطوق لوحده حرفيًا، من غير أي تفسير من عندك.',
            'سجّل تاريخ صدور الحكم وتاريخ إعلانه، لأن ميعاد الطعن بيتحسب عليهم.'
          ],
          steps_en: [
            'Read the heading and note the court, the circuit, the case number and the filing year.',
            'Read the claims to know exactly what was asked of the court.',
            'Read the facts quickly, then stop at the reasons: each defence and the court’s answer.',
            'Copy the operative part on its own, word for word, with no interpretation of your own.',
            'Record the date of the judgment and the date it was served, because the appeal period runs from them.'
          ],
          tip_ar: 'لو المنطوق غامض، اقرأه مع الأسباب: الأسباب بتوضح قصد المحكمة في الأرقام والتواريخ.',
          tip_en: 'If the operative part is unclear, read it with the reasons: they clarify what the court meant by the numbers and dates.',
          quiz: [
            { q_ar: 'إيه الجزء اللي بيتنفذ من الحكم؟', q_en: 'Which part of a judgment is enforced?',
              o_ar: ['الوقائع', 'الأسباب', 'المنطوق'], o_en: ['The facts', 'The reasons', 'The operative part'], a: 2,
              w_ar: 'المنطوق هو القرار نفسه، والباقي شرح وبناء عليه.', w_en: 'The operative part is the decision itself; the rest explains it.' },
            { q_ar: 'الأسباب بتفيدك أكتر في إيه؟', q_en: 'The reasons help you most with what?',
              o_ar: ['فهم منطق المحكمة والطعن', 'معرفة مصاريف القضية', 'تحديد ميعاد الجلسة'], o_en: ['Understanding the court’s logic and appealing', 'Knowing the costs', 'Fixing the hearing date'], a: 0,
              w_ar: 'الطعن بيتبني على أسباب الحكم، مش على النتيجة بس.', w_en: 'An appeal is built on the reasons, not only on the outcome.' },
            { q_ar: 'الطلبات في الحكم معناها؟', q_en: 'The claims in a judgment are what?',
              o_ar: ['اللي الخصوم طلبوه', 'اللي المحكمة حكمت بيه', 'مصاريف القضية'], o_en: ['What the parties asked for', 'What the court decided', 'The case costs'], a: 0,
              w_ar: 'الطلبات هي مطالب الأطراف، والمنطوق هو الرد عليها.', w_en: 'The claims are what the parties wanted; the operative part answers them.' },
            { q_ar: 'عشان تعرف ميعاد الطعن، محتاج تعرف إيه؟', q_en: 'To know the appeal period you need what?',
              o_ar: ['تاريخ الحكم أو إعلانه', 'اسم المحامي', 'عدد الجلسات'], o_en: ['The date of the judgment or of its service', 'The lawyer’s name', 'The number of hearings'], a: 0,
              w_ar: 'الميعاد بيتحسب من تاريخ الحكم أو إعلانه حسب الحالة.', w_en: 'The period runs from the judgment or its service, depending on the case.' },
            { q_ar: 'الديباجة في الحكم فيها إيه؟', q_en: 'What is in the heading of a judgment?',
              o_ar: ['بيانات المحكمة والأطراف', 'دفوع الخصوم', 'منطوق الحكم'], o_en: ['The court and party details', 'The defences', 'The operative part'], a: 0,
              w_ar: 'الديباجة هي بيانات التعريف: المحكمة والدائرة والأرقام والأطراف.', w_en: 'The heading is the identifying data: court, circuit, numbers and parties.' }
          ]
        },

        {
          id: 'l3',
          title_ar: 'مذكرة دفاع',
          title_en: 'A defence memorandum',
          minutes: 22,
          summary_ar: 'المذكرة بتوصل حجتك بترتيب: وقائع، دفوع، طلبات. الدرس ده بيوريك الهيكل اللي المحكمة بتقراه بسهولة.',
          summary_en: 'A memorandum delivers your argument in order: facts, defences, requests. This lesson gives the structure a court can read easily.',
          body_ar: [
            'المذكرة مش قصة، هي حجة مرتبة. المحكمة بتقرأ عشرات المذكرات في الجلسة، فالمذكرة اللي بيوصل منها الطلب في أول صفحة بتكسب وقتها.',
            'الهيكل العملي: مقدمة قصيرة بموضوع النزاع، وقائع مرقمة بالتواريخ، دفوع شكلية (الاختصاص وشكل الدعوى)، دفوع موضوعية، ثم طلبات واضحة ومحددة. كل واقعة لازم يكون معاها مستند أو دليل، وكل دفع متبني على اللي قبله.'
          ],
          body_en: [
            'A memorandum is not a story; it is an ordered argument. A court reads dozens of them in a session, so the one whose request is clear on the first page saves time.',
            'The practical structure: a short introduction, facts numbered with dates, formal defences (jurisdiction and the form of the case), substantive defences, then clear and specific requests. Every fact needs a document or a piece of evidence, and each defence builds on the one before.'
          ],
          steps_ar: [
            'اكتب وقائع مرقمة، كل واقعة بتاريخها ومستندها.',
            'افصل الدفوع الشكلية عن الموضوعية في عنوانين واضحين.',
            'اربط كل دفع بالمستند اللي بيثبته، واذكر رقم المستند.',
            'اختم بطلبات محددة: إيه اللي بتطلبه بالظبط، ولو بديل فإيه.',
            'راجع الأسماء والتواريخ والأرقام قبل التقديم، واقرأها بصوت عالي مرة.'
          ],
          steps_en: [
            'Write the facts as numbered points, each with its date and its document.',
            'Separate formal defences from substantive ones under clear headings.',
            'Tie each defence to the document that proves it, and cite the document number.',
            'Close with specific requests: exactly what you ask for, and the alternative if any.',
            'Check names, dates and numbers before filing, and read it aloud once.'
          ],
          tip_ar: 'المذكرة الطويلة من غير عناوين بتضيع الحجة. عنوان لكل دفع بيخلي المحكمة توصل له في ثانية.',
          tip_en: 'A long memorandum without headings loses its argument. A heading per defence lets the court find it in a second.',
          quiz: [
            { q_ar: 'الترتيب المنطقي للمذكرة؟', q_en: 'The logical order of a memorandum?',
              o_ar: ['طلبات، وقائع، دفوع', 'وقائع، دفوع، طلبات', 'دفوع، طلبات، وقائع'], o_en: ['Requests, facts, defences', 'Facts, defences, requests', 'Defences, requests, facts'], a: 1,
              w_ar: 'الوقائع بتبني الدفوع، والدفوع بتوصل للطلبات.', w_en: 'The facts build the defences, and the defences lead to the requests.' },
            { q_ar: 'الدفوع الشكلية بتتعلق بإيه؟', q_en: 'Formal defences concern what?',
              o_ar: ['شكل الدعوى والاختصاص', 'موضوع النزاع', 'مصاريف المحامي'], o_en: ['The form of the case and jurisdiction', 'The merits', 'The lawyer’s costs'], a: 0,
              w_ar: 'الشكلية بتتعلق بقبول الدعوى نفسها قبل موضوعها.', w_en: 'Formal defences concern whether the case is properly brought, before its merits.' },
            { q_ar: 'كل واقعة في المذكرة محتاجة إيه؟', q_en: 'Each fact in a memorandum needs what?',
              o_ar: ['مستند أو دليل', 'رأي شخصي', 'تكرار'], o_en: ['A document or evidence', 'A personal opinion', 'Repetition'], a: 0,
              w_ar: 'الواقعة من غير دليل بتبقى كلام، والدليل هو اللي بيخليها حجة.', w_en: 'A fact without evidence is just words; evidence makes it an argument.' },
            { q_ar: 'الطلبات لازم تكون إزاي؟', q_en: 'The requests must be what?',
              o_ar: ['واضحة ومحددة', 'عامة وواسعة', 'متكررة'], o_en: ['Clear and specific', 'General and broad', 'Repeated'], a: 0,
              w_ar: 'المحكمة مش بتقدر تحكم بحاجة مش محددة في الطلبات.', w_en: 'A court cannot decide something that is not specified in the requests.' },
            { q_ar: 'إيه أثر مذكرة طويلة من غير عناوين؟', q_en: 'What does a long memorandum without headings do?',
              o_ar: ['بتقوّي الحجة', 'بتضيع الحجة', 'بتسرّع الجلسة'], o_en: ['Strengthens the argument', 'Loses the argument', 'Speeds the hearing up'], a: 1,
              w_ar: 'من غير ترتيب، المحكمة ممكن متوصلش للدفع الأساسي أصلًا.', w_en: 'Without order, the court may never reach the main defence.' }
          ]
        },

        {
          id: 'l4',
          title_ar: 'توكيل وإنذار قانوني',
          title_en: 'A power of attorney and a legal notice',
          minutes: 22,
          summary_ar: 'الورقتين اللي بيبدأ بيهم أغلب الشغل: التوكيل بيمكّن المحامي، والإنذار بيثبت إنك طلبت. الدرس ده بيغطي الاتنين.',
          summary_en: 'The two papers most work starts with: the power of attorney empowers the lawyer, and the notice proves you asked. This lesson covers both.',
          body_ar: [
            'التوكيل هو الورقة اللي بتحدد إيه اللي المحامي يقدر يعمله باسمك. التوكيل العام بيمكّن من تمثيل عام في حدود القانون، والتوكيل الخاص بيحدد الإجراء بدقة زي البيع أو التسجيل أو رفع دعوى معينة. أهم قاعدة: اقرأ الصلاحيات كلمة كلمة قبل التوقيع، وخد نسخة بعد التوثيق.',
            'الإنذار أداة إثبات قبل ما يكون أداة ضغط: بيثبت إنك طلبت حاجة في تاريخ معين وحددت مهلة، وإن الطرف الآخر كان عارف. الإنذار مش لازم يكون طويل — المهم فيه بيانات الطرفين، والمطلوب بالظبط، والمهلة، وإيه اللي هيحصل بعدها. والأهم من الصياغة: إرساله بطريقة تثبت الاستلام.'
          ],
          body_en: [
            'A power of attorney sets what the lawyer may do in your name. A general power allows general representation within the law, while a specific power names the act precisely: a sale, a registration or a particular case. The key rule: read the powers word by word before signing, and take a copy after the official authentication.',
            'A notice is proof before it is pressure: it shows you asked for something on a certain date, set a deadline, and that the other side knew. It does not need to be long — what matters is the parties, the exact request, the deadline and what follows it. More important than the wording is sending it in a way that proves receipt.'
          ],
          steps_ar: [
            'حدد الغرض من التوكيل بدقة: إجراء واحد ولا تمثيل عام؟',
            'اختار النوع المناسب، ولو الغرض محدد اختار التوكيل الخاص.',
            'اقرأ الصلاحيات واحدة واحدة، وراجع أي بند فيه إقرار أو تنازل.',
            'وثّق التوكيل رسميًا، وخد نسخة تحتفظ بها مع أوراقك.',
            'في الإنذار: اكتب المطلوب بدقة والمهلة بتاريخ، واذكر إنك هتاخد إجراءات قانونية بعدها.',
            'ابعت الإنذار بعلم وصول أو بإثبات كتابي، واحتفظ بالإيصال ونسخة من الإنذار.'
          ],
          steps_en: [
            'Define the purpose precisely: one act or general representation?',
            'Choose the right type; for a defined act, use the specific power.',
            'Read the powers one by one and check any clause with an acknowledgement or a waiver.',
            'Authenticate the power of attorney officially, and keep a copy with your papers.',
            'In the notice: state the request precisely and the deadline as a date, and say you will take legal steps after it.',
            'Send the notice with proof of delivery, and keep the receipt and a copy of the notice.'
          ],
          tip_ar: 'توكيل فيه صلاحية مش محتاجها بيوسّع المسؤولية من غير داعي، وإنذار واضح بعلم وصول أقوى من إنذار طويل مش عارف وصل ولا لأ.',
          tip_en: 'A power with authorities you do not need widens responsibility for nothing, and a clear notice with proof of delivery beats a long one with no proof it arrived.',
          quiz: [
            { q_ar: 'التوكيل الخاص أنسب لإيه؟', q_en: 'A specific power of attorney suits what?',
              o_ar: ['إجراء محدد', 'كل التصرفات', 'التمثيل أمام كل الجهات'], o_en: ['A defined act', 'All transactions', 'Every body at once'], a: 0,
              w_ar: 'الخاص بيحدد الإجراء بدقة، وده أنسب لما تعرف بالظبط عايز إيه.', w_en: 'The specific power names the act, which suits a known, defined step.' },
            { q_ar: 'أهم خطوة قبل توقيع التوكيل؟', q_en: 'The most important step before signing a power of attorney?',
              o_ar: ['قراءة الصلاحيات', 'معرفة الأتعاب', 'اختيار اليوم'], o_en: ['Reading the powers', 'Knowing the fee', 'Choosing the day'], a: 0,
              w_ar: 'التوقيع معناه تفويض، فلازم تعرف بتفوّض في إيه.', w_en: 'Signing delegates authority, so you must know what you are delegating.' },
            { q_ar: 'الفايدة الأساسية للإنذار؟', q_en: 'The main use of a notice?',
              o_ar: ['إثبات المطالبة وتاريخها', 'إلغاء العقد', 'تحديد الأتعاب'], o_en: ['Proving the request and its date', 'Cancelling the contract', 'Fixing the fees'], a: 0,
              w_ar: 'الإنذار بيوثّق إنك طلبت وإن الطرف الآخر اتعلم.', w_en: 'A notice documents that you asked and that the other side was informed.' },
            { q_ar: 'أفضل طريقة لإرسال الإنذار؟', q_en: 'The best way to send a notice?',
              o_ar: ['بعلم وصول', 'رسالة صوتية', 'كلام في التليفون'], o_en: ['With proof of delivery', 'A voice message', 'A phone call'], a: 0,
              w_ar: 'الإثبات الكتابي هو اللي ينفع بعد كده، والكلام مش بيثبت حاجة.', w_en: 'Written proof is what counts later; a call proves nothing.' },
            { q_ar: 'الإنذار لازم يكون طويل؟', q_en: 'Must a notice be long?',
              o_ar: ['أيوه كل ما يطول يبقى أقوى', 'لأ، المهم الوضوح والمهلة', 'لازم ١٠ صفحات'], o_en: ['Yes, longer is stronger', 'No, clarity and the deadline matter', 'It must be ten pages'], a: 1,
              w_ar: 'الطول مش بيضيف حجة، والوضوح في المطلوب والمهلة هو اللي بيضيف.', w_en: 'Length adds no argument; clarity about the request and the deadline does.' }
          ]
        },

        {
          id: 'l5',
          title_ar: 'خطوات رفع دعوى من المكتب للمحكمة',
          title_en: 'Filing a case, from the office to the court',
          minutes: 22,
          summary_ar: 'من تحديد المحكمة لحد متابعة الجلسات: خريطة الإجراءات اللي بتبدأ بيها دعوى.',
          summary_en: 'From choosing the court to following the hearings: the map of steps that starts a case.',
          body_ar: [
            'رفع الدعوى سلسلة إجراءات، وكل خطوة فيها بتأثر على اللي بعدها. البداية دايمًا: تحديد نوع النزاع والمحكمة المختصة، لأن الخطأ في الاختصاص بيضيع وقت ومصاريف.',
            'بعد كده تجهيز المستندات، وصياغة صحيفة الدعوى بالطلبات، وإيداعها بقلم الكتاب وسداد الرسوم، والحصول على رقم القضية، ثم إعلان الخصم ومتابعة الجلسات. تنظيم السجل من أول يوم بيوفر شهور بعد كده.'
          ],
          body_en: [
            'Filing a case is a chain of steps, and each one affects the next. It always starts with identifying the kind of dispute and the competent court, because a wrong court wastes time and money.',
            'Then you prepare the documents, draft the statement of claim with its requests, file it at the registry and pay the fees, take the case number, serve the other party, and follow the hearings. Organising the record from day one saves months later.'
          ],
          steps_ar: [
            'حدد نوع النزاع والمحكمة المختصة قبل أي حاجة.',
            'جهّز المستندات: العقود، الإيصالات، المراسلات، البلاغ، وأي دليل.',
            'اكتب صحيفة الدعوى بوقائع مرتبة وطلبات محددة.',
            'أودع الصحيفة بقلم الكتاب، سدّد الرسوم، وخد رقم القضية.',
            'تابع الإعلان والجلسات، وسجّل كل جلسة والمطلوب فيها.',
            'خزّن نسخة رقمية من كل ورقة، واربط كل مستند برقمه في السجل.'
          ],
          steps_en: [
            'Identify the kind of dispute and the competent court before anything else.',
            'Prepare the documents: contracts, receipts, correspondence, the report and any evidence.',
            'Draft the statement of claim with ordered facts and specific requests.',
            'File it at the registry, pay the fees and take the case number.',
            'Follow the service and the hearings, and record each hearing and what it required.',
            'Keep a digital copy of every paper, and tie each document to its number in the record.'
          ],
          tip_ar: 'ملف واحد منظم فيه كل المستندات بترقيم واحد بيوفر على المحامي وقت، وبيقلل خطر ضياع ورقة.',
          tip_en: 'One organised file with a single numbering saves the lawyer time and reduces the risk of a lost paper.',
          quiz: [
            { q_ar: 'أول خطوة قبل رفع الدعوى؟', q_en: 'The first step before filing?',
              o_ar: ['تحديد المحكمة المختصة', 'دفع الرسوم', 'حجز جلسة'], o_en: ['Identify the competent court', 'Pay the fees', 'Book a hearing'], a: 0,
              w_ar: 'الاختصاص بيحدد المحكمة الصح، والخطأ فيه بيضيع الوقت.', w_en: 'Jurisdiction decides the right court; getting it wrong wastes time.' },
            { q_ar: 'رقم القضية بييجي منين؟', q_en: 'Where does the case number come from?',
              o_ar: ['قلم الكتاب عند الإيداع', 'المحامي', 'الخصم'], o_en: ['The registry when you file', 'The lawyer', 'The other party'], a: 0,
              w_ar: 'الرقم بيتولد عند الإيداع، وهو مفتاح المتابعة.', w_en: 'It is created at filing and is the key to following the case.' },
            { q_ar: 'ليه إعلان الخصم مهم؟', q_en: 'Why does serving the other party matter?',
              o_ar: ['عشان يبقى على علم بالدعوى', 'عشان يدفع الرسوم', 'عشان يختار المحكمة'], o_en: ['So they know about the case', 'So they pay the fees', 'So they choose the court'], a: 0,
              w_ar: 'من غير إعلان صحيح، الدعوى ممكن تتوقف أو تتأجل.', w_en: 'Without proper service, the case can stall or be adjourned.' },
            { q_ar: 'متابعة الجلسات بتحتاج إيه؟', q_en: 'Following hearings needs what?',
              o_ar: ['سجل بالمواعيد والمستندات', 'حضور بدون أوراق', 'متابعة شفهية'], o_en: ['A record of dates and documents', 'Attending without papers', 'Word of mouth'], a: 0,
              w_ar: 'السجل هو اللي بيمنع تفويت ميعاد أو مستند.', w_en: 'The record is what stops a missed date or document.' },
            { q_ar: 'لو المستندات ناقصة عند الرفع؟', q_en: 'If the documents are incomplete at filing?',
              o_ar: ['بتضعف الموقف أو بتأجل النظر', 'مش بتفرق', 'بتلغي الدعوى دايمًا'], o_en: ['They weaken the case or delay it', 'It makes no difference', 'They always cancel the case'], a: 0,
              w_ar: 'النقص في المستندات بيدي فرصة للخصم وللتأجيل.', w_en: 'Missing documents give the other side an opening and cause adjournments.' }
          ]
        },

        {
          id: 'l6',
          title_ar: 'الملف والمستندات وتنظيم القضية',
          title_en: 'The file, the documents and running a case',
          minutes: 18,
          summary_ar: 'القضية بتتحرك بالورق المرتب. الدرس ده بيوريك تبني ملف تقدر تشتغل منه إنت ومحاميك.',
          summary_en: 'A case moves on an organised file. This lesson shows you how to build a file you and your lawyer can work from.',
          body_ar: [
            'الملف المنظم هو نص الشغل في أي قضية. لما تكون المستندات مرقمة ومفهرسة، بتبقى المراجعة أسرع والخطأ أقل، وأي حد بيشتغل على الملف بيفهمه من غير ما تسأله.',
            'التنظيم مش بيروقراطية: فهرس فيه رقم كل ورقة وتاريخها ومصدرها، سجل جلسات فيه اللي حصل والمطلوب في الجلسة الجاية، وقائمة مواعيد حرجة (تقادم، طعن، إيداع) في مكان واحد. ونسخة رقمية بنسخة احتياطية، والأصل في مكان أمين.'
          ],
          body_en: [
            'An organised file is the core of the work in any case. When documents are numbered and indexed, review is faster and mistakes are fewer, and anyone working on the file understands it without asking you.',
            'Organising is not bureaucracy: an index with each paper’s number, date and source; a hearing log with what happened and what is due next; and a single list of critical dates (limitation, appeal, filing). A digital copy with a backup, and the originals in a safe place.'
          ],
          steps_ar: [
            'اعمل فهرس: رقم الورقة، تاريخها، مصدرها، وإيه اللي بتثبته.',
            'رقّم كل ورقة على ظهرها بنفس رقم الفهرس، ومتغيّرش الترقيم بعد كده.',
            'افصل الملف لأقسام: أوراق رسمية، مراسلات، أدلة، أوراق الخصم، وأوراق المحكمة.',
            'اعمل سجل جلسات: التاريخ، المحكمة، اللي حصل، والمطلوب في الجلسة الجاية.',
            'سجّل المواعيد الحرجة في تقويم فيه تنبيه قبل الميعاد بوقت كافي.',
            'خزّن نسخة رقمية منظمة بنفس الترقيم، وخد نسخة احتياطية، واحفظ الأصل في مكان أمين.'
          ],
          steps_en: [
            'Build an index: paper number, date, source and what it proves.',
            'Number each paper on its back with the same index number, and never renumber later.',
            'Split the file into sections: official papers, correspondence, evidence, the other side’s papers, court papers.',
            'Keep a hearing log: date, court, what happened, and what is due at the next hearing.',
            'Put the critical dates in a calendar with a reminder early enough to act.',
            'Keep an organised digital copy with the same numbering, make a backup, and store the originals safely.'
          ],
          tip_ar: 'أي ورقة جديدة بتتحط في مكانها في الفهرس في نفس اليوم. الملف اللي بيتبنى بالتراكم بيفقد ورقة في أول أسبوع.',
          tip_en: 'Every new paper goes into its place in the index the same day. A file built by accumulation loses a paper in the first week.',
          quiz: [
            { q_ar: 'أهم فايدة للفهرسة؟', q_en: 'The main benefit of an index?',
              o_ar: ['الوصول السريع للمستند وتاريخه', 'زيادة عدد الأوراق', 'الشكل الجمالي'], o_en: ['Fast access to a document and its date', 'More papers', 'A nicer look'], a: 0,
              w_ar: 'الفهرس بيخلي أي ورقة توصلها في ثانية، وده اللي بيمنع الفوضى.', w_en: 'The index gets you to any paper in a second, which is what prevents chaos.' },
            { q_ar: 'سجل الجلسات لازم فيه إيه؟', q_en: 'What must the hearing log hold?',
              o_ar: ['اللي حصل والمطلوب في الجلسة الجاية', 'أسماء الشهود بس', 'مصاريف المواصلات'], o_en: ['What happened and what is due next', 'Witness names only', 'Travel costs'], a: 0,
              w_ar: 'السجل هو اللي بيربط الجلسة اللي فاتت باللي بعدها.', w_en: 'The log ties the last hearing to the next one.' },
            { q_ar: 'المواعيد الحرجة (تقادم/طعن) تتحفظ فين؟', q_en: 'Where do critical dates (limitation, appeal) belong?',
              o_ar: ['تقويم فيه تنبيه مسبق', 'في الذاكرة', 'في رسالة قديمة'], o_en: ['A calendar with an early reminder', 'In memory', 'An old message'], a: 0,
              w_ar: 'الميعاد اللي مش مسجل هو الميعاد اللي بيتفوّت.', w_en: 'A date that is not recorded is the one that gets missed.' },
            { q_ar: 'أوراق الخصم بتتحفظ فين؟', q_en: 'Where do the other side’s papers go?',
              o_ar: ['في قسم منفصل داخل نفس الملف', 'مع الأوراق الرسمية مختلطة', 'مش بتتحفظ'], o_en: ['In a separate section of the same file', 'Mixed with the official papers', 'They are not kept'], a: 0,
              w_ar: 'الفصل بيمنع الخلط، وبيخليك تعرف بسهولة إيه اللي من عندك وإيه اللي من عند الخصم.', w_en: 'Separating prevents mixing and shows what is yours and what is theirs.' },
            { q_ar: 'النسخة الرقمية بتغني عن الأصل؟', q_en: 'Does the digital copy replace the original?',
              o_ar: ['لأ، الأصل بيتحفظ والرقمي للنسخ والمراجعة', 'أيوه دايمًا', 'لو الصورة واضحة أيوه'], o_en: ['No, keep the original; the digital copy is for copies and review', 'Yes, always', 'Yes if the scan is clear'], a: 0,
              w_ar: 'النسخة الرقمية بتسهّل الشغل، لكن الأصل هو اللي بيتقدم ويتحفظ.', w_en: 'The digital copy makes work easier, but the original is what is filed and kept.' }
          ]
        }

      ]
    },

    /* ---------------- المسار الثاني: هيكل جاهز (بحري) ----------------
       انسخ الكائن ده واملا الدروس. الحقول المطلوبة لكل درس:
       id, title_ar, title_en, minutes, summary_ar, summary_en,
       body_ar[], body_en[], steps_ar[], steps_en[], tip_ar, tip_en,
       quiz[] (5 أسئلة: q_ar, q_en, o_ar[3], o_en[3], a = رقم الاختيار الصح, w_ar, w_en)
       بعد ما تخلص: شيل soon: true عشان المسار يفتح للطلبة.
    ---------------------------------------------------------------- */
    {
      id: 'maritime',
      title_ar: 'المدخل للعمل البحري',
      title_en: 'An introduction to maritime work',
      level_ar: 'مبتدئ',
      level_en: 'Beginner',
      hours: 2,
      soon: true,
      desc_ar: 'مسار تاني جاهز يتضاف من نفس الملف: عقود البحارة، الأجور، النزول، والتأمين — من غير ما تعيد بناء حاجة.',
      desc_en: 'A second track that plugs in from the same file: seafarers’ contracts, wages, repatriation and insurance — with no rebuilding.',
      lessons: []
    }

  ],

  /* ---------------- محاكمة تجريبية (محاكاة نصية) ----------------
     كل مرحلة: prompt + كلام القاضي + اختيارات بنقط وملاحظات.
     لإضافة سيناريو تاني: انسخ الكائن وزوّد id جديد.
  ---------------------------------------------------------------- */
  mockTrials: [
    {
      id: 'trial-1',
      title_ar: 'محاكمة تجريبية: نزاع توريد',
      title_en: 'Mock trial: a supply dispute',
      intro_ar: 'عميل دفع مقدم لتوريد بضاعة، والمورد سلّم جزء ناقص ورفض يرد المقدم. مفيش عقد مكتوب، لكن فيه تحويلات ورسائل وإيصال استلام. اختار دورك وترافع — القاضي هيسمعك مرحلة مرحلة، وفي الآخر تقييم بنقط وملاحظات.',
      intro_en: 'A client paid a deposit for goods; the supplier delivered only part and refused to return the deposit. There is no written contract, but there are transfers, messages and a delivery receipt. Pick your role and argue — the judge hears you stage by stage, with a scored assessment at the end.',
      roles: [
        {
          id: 'plaintiff',
          title_ar: 'محامي المدعي (اللي دفع)',
          title_en: 'Counsel for the claimant (the payer)',
          brief_ar: 'هدفك: تثبت إن فيه اتفاق، وإن الدفع حصل، وإن التسليم ناقص، وتوصل لطلب محدد بالرد والتعويض.',
          brief_en: 'Your goal: prove the agreement, the payment and the short delivery, and reach a specific request for restitution and compensation.',
          stages: [
            {
              prompt_ar: 'الجلسة الأولى: القاضي بيسألك تبدأ بإيه؟',
              prompt_en: 'First hearing: the judge asks how you begin.',
              judge_ar: '«اعرض طلبك ومستنداتك الأساسية بإيجاز.»',
              judge_en: '“Set out your request and your core documents briefly.”',
              options: [
                { t_ar: 'أبدأ بالطلبات المحددة وبالمستندات الأساسية: التحويلات والرسائل وإيصال الاستلام', t_en: 'Start with the specific requests and the core documents: transfers, messages, the receipt', pts: 3,
                  fb_ar: 'المحكمة بتحتاج تعرف إيه المطلوب وإيه اللي بيثبته من أول دقيقة، والترتيب ده بيوفر وقت الجلسة.', fb_en: 'The court needs the request and the proof from the first minute; that order saves the session.' },
                { t_ar: 'أحكي القصة كاملة من الأول بالتفصيل من غير ما أشير لمستند', t_en: 'Tell the whole story in detail without pointing to any document', pts: 1,
                  fb_ar: 'الحكاية من غير مستند بتفضل كلام، والواقعة اللي مش مربوطة بورقة بتضعف.', fb_en: 'A story without documents stays words; a fact not tied to a paper weakens.' },
                { t_ar: 'أطلب تأجيل عشان أجهز الورق', t_en: 'Ask for an adjournment to prepare the papers', pts: 0,
                  fb_ar: 'التأجيل من غير سبب قوي بيستهلك ثقة المحكمة ووقت القضية.', fb_en: 'An adjournment with no strong reason spends the court’s patience and the case’s time.' }
              ]
            },
            {
              prompt_ar: 'الخصم قال: «مفيش عقد، يعني مفيش اتفاق». ردك؟',
              prompt_en: 'The other side says: “No contract means no agreement.” Your reply?',
              judge_ar: '«إيه دليلك على الاتفاق؟»',
              judge_en: '“What proves the agreement?”',
              options: [
                { t_ar: 'أعرض التحويلات والرسائل مرتبة بالتواريخ، وأربط كل مبلغ بطلبه', t_en: 'Show the transfers and messages ordered by date, tying each amount to its order', pts: 3,
                  fb_ar: 'الاتفاق بيتثبت بالسلوك والمراسلات زي ما بيتثبت بالعقد، والترتيب الزمني هو اللي بيحكي.', fb_en: 'An agreement is proved by conduct and messages as much as by a contract; the timeline tells it.' },
                { t_ar: 'أعتمد على شهادة شفهية بس', t_en: 'Rely on oral testimony alone', pts: 1,
                  fb_ar: 'الشهادة بتنفع، لكن من غير ورق بتبقى ضعيفة قصاد تحويلات مشروحة.', fb_en: 'Testimony helps, but without paper it is weak against explained transfers.' },
                { t_ar: 'أقول إن العقد كان موجود وضاع', t_en: 'Say the contract existed but was lost', pts: 0,
                  fb_ar: 'الادعاء من غير دليل بيضعف موقفك، والأفضل تبني على اللي موجود فعلًا.', fb_en: 'A claim without evidence weakens you; build on what actually exists.' }
              ]
            },
            {
              prompt_ar: 'القاضي بيسأل عن قيمة النقص في التسليم. تعمل إيه؟',
              prompt_en: 'The judge asks about the value of the missing quantity. What do you do?',
              judge_ar: '«إزاي بتحدد الناقص؟»',
              judge_en: '“How do you establish what is missing?”',
              options: [
                { t_ar: 'أربط كل صنف بكميته في الطلب وإيصال الاستلام، وأوضح الفرق بالأرقام', t_en: 'Tie each item to its quantity in the order and the receipt, and show the difference in numbers', pts: 3,
                  fb_ar: 'الأرقام المربوطة بمستند بتخلي المطالبة قابلة للحساب، وده اللي المحكمة بتحتاجه.', fb_en: 'Numbers tied to a document make the claim calculable, which is what the court needs.' },
                { t_ar: 'أقدم كل الأوراق اللي معايا من غير ترتيب', t_en: 'Hand over every paper with no order', pts: 1,
                  fb_ar: 'الكثرة مش دليل، والورق من غير ترتيب بيصعّب على المحكمة توصل للفرق.', fb_en: 'Volume is not proof; unordered paper makes the difference hard to find.' },
                { t_ar: 'أقول إن الناقص واضح ومش محتاج حساب', t_en: 'Say the shortfall is obvious and needs no calculation', pts: 0,
                  fb_ar: 'المطالبة من غير حساب بتفتح باب للنزاع على القيمة.', fb_en: 'A claim without calculation opens a dispute about the value.' }
              ]
            },
            {
              prompt_ar: 'دورك تسأل الخصم. سؤالك؟',
              prompt_en: 'Your turn to question the other side. Your question?',
              judge_ar: '«اسأل سؤال محدد.»',
              judge_en: '“Ask one specific question.”',
              options: [
                { t_ar: '«استلمت المبلغ المتفق عليه في التحويل المؤرخ كذا؟ وليه الكمية اللي سلمتها أقل؟»', t_en: '“Did you receive the agreed amount in the transfer dated such-and-such, and why was the delivered quantity lower?”', pts: 3,
                  fb_ar: 'سؤال محدد بيجبر الخصم على إجابة محددة، والإجابة نفسها بتبقى دليل.', fb_en: 'A specific question forces a specific answer, and the answer becomes evidence.' },
                { t_ar: '«إنت غلطان، صح؟»', t_en: '“You are in the wrong, right?”', pts: 0,
                  fb_ar: 'السؤال العام بيسمح بإجابة مراوغة ومش بيضيف حجة.', fb_en: 'A general question allows an evasive answer and adds nothing.' },
                { t_ar: 'أسيب السؤال وأكمل بالورق', t_en: 'Skip the question and rely on the papers', pts: 1,
                  fb_ar: 'الورق مهم، لكن سؤال دقيق بيفتح ثغرة في رواية الخصم.', fb_en: 'Paper matters, but one precise question can open a gap in their account.' }
              ]
            },
            {
              prompt_ar: 'المرافعة الختامية. تقول إيه؟',
              prompt_en: 'Closing argument. What do you say?',
              judge_ar: '«لخّص طلبك في دقيقة.»',
              judge_en: '“Sum up your request in a minute.”',
              options: [
                { t_ar: 'ثلاث نقاط: الاتفاق، الدفع، النقص — وبعدهم طلب محدد بالرد والتعويض', t_en: 'Three points: agreement, payment, shortfall — then a specific request for restitution and compensation', pts: 3,
                  fb_ar: 'الملخص المرتب بيوصل للمحكمة في دقيقة، والطلب المحدد هو اللي بيتنفذ.', fb_en: 'An ordered summary lands in a minute, and a specific request is what gets enforced.' },
                { t_ar: 'أعيد كل الوقائع من الأول', t_en: 'Repeat every fact from the start', pts: 1,
                  fb_ar: 'الإعادة بتضيع أهم نقطة وسط الكلام.', fb_en: 'Repetition buries the main point.' },
                { t_ar: 'أهدد الخصم بالعواقب', t_en: 'Threaten the other side with consequences', pts: 0,
                  fb_ar: 'التهديد بيضر موقفك قصاد المحكمة ومش بيثبت حاجة.', fb_en: 'Threats hurt you before the court and prove nothing.' }
              ]
            }
          ]
        },
        {
          id: 'defendant',
          title_ar: 'محامي المدعى عليه (المورد)',
          title_en: 'Counsel for the defendant (the supplier)',
          brief_ar: 'هدفك: تبيّن حدود الاتفاق، وتثبت التسليم الجزئي، وتطلب خصم المقابل — من غير ما تنكر واقعة عليها دليل.',
          brief_en: 'Your goal: show the limits of the agreement, prove the partial delivery, and ask for an offset — without denying a fact that is documented.',
          stages: [
            {
              prompt_ar: 'الجلسة الأولى: موقفك الافتتاحي؟',
              prompt_en: 'First hearing: your opening position?',
              judge_ar: '«ابدأ بموقفك.»',
              judge_en: '“State your position.”',
              options: [
                { t_ar: 'أذكر الدفوع الشكلية الحقيقية بإيجاز، وبعدها أعلن إني مستعد لمناقشة الموضوع', t_en: 'Raise the real formal defences briefly, then say you are ready on the merits', pts: 3,
                  fb_ar: 'الدفع الشكلي الحقيقي بيوفر وقت، والاستعداد للموضوع بيمنع تأجيل.', fb_en: 'A real formal defence saves time, and readiness on the merits prevents adjournment.' },
                { t_ar: 'أبدأ بالهجوم على المدعي وشخصه', t_en: 'Open by attacking the claimant personally', pts: 0,
                  fb_ar: 'الهجوم الشخصي مش دفع، وبيخلي المحكمة تركز على النبرة مش على الحجة.', fb_en: 'Personal attacks are not a defence; they turn the court to tone instead of substance.' },
                { t_ar: 'أتجاهل الشكل وأتكلم في الموضوع بس', t_en: 'Ignore form and speak only on the merits', pts: 2,
                  fb_ar: 'ده مقبول، لكن أي دفع شكلي حقيقي بيتفوّت لو متكلمتش عنه.', fb_en: 'Acceptable, but any real formal defence is lost if you do not raise it.' }
              ]
            },
            {
              prompt_ar: 'المدعي قدم تحويلات ورسائل. ردك؟',
              prompt_en: 'The claimant produced transfers and messages. Your reply?',
              judge_ar: '«إيه تعليقك على المستندات؟»',
              judge_en: '“Your comment on the documents?”',
              options: [
                { t_ar: 'أناقش كل مستند: تاريخه، مصدره، وإيه اللي بيثبته بالظبط وإيه اللي مش بيثبته', t_en: 'Discuss each document: its date, source, and exactly what it proves and does not', pts: 3,
                  fb_ar: 'المناقشة الدقيقة بتبني موقف، وممكن تحيّد جزء من المستندات من غير إنكار.', fb_en: 'Precise discussion builds a position and can set part of the documents aside without denial.' },
                { t_ar: 'أقول إن كل المستندات مزورة من غير دليل', t_en: 'Say all the documents are forged, with no evidence', pts: 0,
                  fb_ar: 'الادعاء الشامل من غير دليل بيرجع عليك.', fb_en: 'A blanket accusation without proof rebounds on you.' },
                { t_ar: 'أطلب تأجيل لمراجعة الأوراق', t_en: 'Ask for an adjournment to review the papers', pts: 1,
                  fb_ar: 'التأجيل مش غلط دايمًا، لكنه بيدي انطباع إنك مش مستعد.', fb_en: 'An adjournment is not always wrong, but it reads as unprepared.' }
              ]
            },
            {
              prompt_ar: 'القاضي بيسأل: إيه حدود الاتفاق من وجهة نظرك؟',
              prompt_en: 'The judge asks: what were the limits of the agreement?',
              judge_ar: '«اتفقتم على إيه بالظبط؟»',
              judge_en: '“What exactly did you agree?”',
              options: [
                { t_ar: 'أوضح إن الاتفاق كان على كمية ومواعيد محددة، وأطلب من المدعي إثبات أي شرط زيادة', t_en: 'Explain that it covered a specific quantity and dates, and ask the claimant to prove any extra term', pts: 3,
                  fb_ar: 'تحديد نطاق الاتفاق بيقلل المطالبة، وعبء إثبات الشرط الزيادة على اللي بيدّعيه.', fb_en: 'Defining the scope narrows the claim; proving an extra term falls on whoever asserts it.' },
                { t_ar: 'أعترف بكل حاجة المدعي بيقولها', t_en: 'Admit everything the claimant says', pts: 0,
                  fb_ar: 'الاعتراف بيقفل الدفاع، ومش مطلوب منك توافق على رواية الخصم.', fb_en: 'Admission closes your defence; you are not required to agree with their account.' },
                { t_ar: 'أقول إن الاتفاق شفهي ومش واضح', t_en: 'Say the agreement was verbal and unclear', pts: 1,
                  fb_ar: 'الغموض لو استخدمته صح بيقلل المطالبة، لكن من غير تفاصيل بيفضل كلام.', fb_en: 'Uncertainty, used well, narrows the claim; without detail it stays words.' }
              ]
            },
            {
              prompt_ar: 'تسليم جزئي حصل فعلًا. تعمل إيه؟',
              prompt_en: 'A partial delivery did happen. What do you do?',
              judge_ar: '«إيه موقفك من التسليم؟»',
              judge_en: '“Your position on the delivery?”',
              options: [
                { t_ar: 'أقدم إثبات التسليم الجزئي، وأطلب خصم قيمته من أي مبلغ محكوم به', t_en: 'Prove the partial delivery and ask for its value to be offset against any award', pts: 3,
                  fb_ar: 'الاعتراف الجزئي المدعوم بمستند بيحمي مصداقيتك وبيقلل المبلغ.', fb_en: 'A documented partial admission protects your credibility and reduces the amount.' },
                { t_ar: 'أقول إن كل الكمية اتسلمت من غير دليل', t_en: 'Claim the full quantity was delivered, with no proof', pts: 1,
                  fb_ar: 'ادعاء ضد إيصال استلام بيضعف موقفك في النقطة اللي كنت ممكن تكسبها.', fb_en: 'A claim against a receipt weakens the point you could have won.' },
                { t_ar: 'أتهم المدعي بالتأخير من غير مستند', t_en: 'Accuse the claimant of delay with no document', pts: 0,
                  fb_ar: 'الاتهام من غير مستند بيبقى مجرد رأي.', fb_en: 'An accusation without a document is just an opinion.' }
              ]
            },
            {
              prompt_ar: 'المرافعة الختامية. تقول إيه؟',
              prompt_en: 'Closing argument. What do you say?',
              judge_ar: '«لخّص دفاعك.»',
              judge_en: '“Sum up your defence.”',
              options: [
                { t_ar: 'نقطتين: نطاق الاتفاق، والتسليم الجزئي — وأطلب رفض الزيادة أو خصم المقابل', t_en: 'Two points: the scope of the agreement and the partial delivery — ask to reject the excess or offset the value', pts: 3,
                  fb_ar: 'الملخص المرتب بيثبت إنك قرأت الملف، والطلب البديل بيدي المحكمة طريق واضح.', fb_en: 'An ordered summary shows you read the file, and the alternative request gives the court a clear path.' },
                { t_ar: 'أطلب تأجيل للتفكير', t_en: 'Ask for an adjournment to think', pts: 1,
                  fb_ar: 'التأجيل في الختام بيضيع الفرصة اللي بنيتها.', fb_en: 'An adjournment at closing wastes the position you built.' },
                { t_ar: 'أسحب الطلبات وأوافق على كل حاجة', t_en: 'Withdraw the requests and agree to everything', pts: 0,
                  fb_ar: 'السحب من غير سبب بيحوّل النزاع لخسارة كاملة.', fb_en: 'Withdrawing for no reason turns the dispute into a total loss.' }
              ]
            }
          ]
        }
      ]
    }
  ]

};
