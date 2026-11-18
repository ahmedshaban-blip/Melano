export function getBrandRecommendation(answers) {
    const { interest, preference } = answers
    if (interest === 'makeup') {
        if (preference === 'bold') {
            return {
                name: 'شيجلام',
                title: 'شيجلام — Makeup & Trends',
                desc: 'يناسبكِ أسلوب شيجلام الجريء والعملي! استكشفي عالم المكياج العصري وتجربة الصيحات الجديدة بسهولة تامة.',
                link: '/collection?brand=شيجلام',
                icon: 'auto_awesome',
            }
        } else {
            return {
                name: 'لوريال',
                title: 'لوريال — Premium & Trusted Care',
                desc: 'منتجات لوريال الموثوقة هي رفيقكِ المثالي! احصلي على أفضل مستحضرات العناية والجمال المدعومة بالابتكار والعلم.',
                link: '/collection?brand=لوريال',
                icon: 'verified',
            }
        }
    } else if (interest === 'fragrance') {
        if (preference === 'sensual') {
            return {
                name: 'فيكتوريا سيكريت',
                title: 'فيكتوريا سيكريت — Fragrance & Glamour',
                desc: 'روائح فيكتوريا سيكريت الساحرة تليق بكِ تماماً! تألقي بلمسة أنثوية مميزة وعطور جسم لا تُنسى.',
                link: '/collection?brand=فيكتوريا سيكريت',
                icon: 'favorite',
            }
        } else {
            return {
                name: 'باث اند بودي',
                title: 'باث اند بودي — Body Care & Freshness',
                desc: 'روتين باث اند بودي للترطيب والنعومة هو الخيار الأمثل لكِ! دللي حواسك بروائح منعشة ومستحضرات ترطيب غنية.',
                link: '/collection?brand=باث اند بودي',
                icon: 'spa',
            }
        }
    } else {
        if (preference === 'luxurious') {
            return {
                name: 'باث اند بودي',
                title: 'باث اند بودي — Body Care & Freshness',
                desc: 'روتين باث اند بودي للترطيب والنعومة هو الخيار الأمثل لكِ! دللي حواسك بروائح منعشة ومستحضرات ترطيب غنية.',
                link: '/collection?brand=باث اند بودي',
                icon: 'spa',
            }
        } else {
            return {
                name: 'لوريال',
                title: 'لوريال — Premium & Trusted Care',
                desc: 'منتجات لوريال الموثوقة هي رفيقكِ المثالي! احصلي على أفضل مستحضرات العناية والجمال المدعومة بالابتكار والعلم.',
                link: '/collection?brand=لوريال',
                icon: 'verified',
            }
        }
    }
}
