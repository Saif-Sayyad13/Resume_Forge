/* ResumeForge - sample data + defaults */
(function (RB) {
  'use strict';

  var uid = function () { return Math.random().toString(36).slice(2, 9); };
  RB.uid = uid;

  var SECTION_DEFS = [
    { id: 'summary',        title: 'Summary' },
    { id: 'experience',     title: 'Experience' },
    { id: 'education',      title: 'Education' },
    { id: 'projects',       title: 'Projects' },
    { id: 'skills',         title: 'Skills' },
    { id: 'certifications', title: 'Certifications' },
    { id: 'achievements',   title: 'Achievements' },
    { id: 'languages',      title: 'Languages' }
  ];
  RB.SECTION_DEFS = SECTION_DEFS;

  RB.defaultMeta = function () {
    return {
      template: 'aurora',
      accent: null,        // null = template default
      font: null,          // null = template default
      fontScale: 100,      // percent
      lineHeight: 1.45,
      margin: 'normal',    // narrow | normal | wide
      showPhoto: true,
      photoShape: 'circle' // circle | round | square
    };
  };

  RB.defaultSections = function () {
    return SECTION_DEFS.map(function (s) {
      return { id: s.id, title: s.title, visible: true };
    });
  };

  RB.blank = function () {
    return {
      v: 1,
      name: 'My resume',
      meta: RB.defaultMeta(),
      personal: {
        fullName: '', jobTitle: '', email: '', phone: '', location: '',
        website: '', linkedin: '', github: '', photo: ''
      },
      summary: '',
      experience: [],
      education: [],
      projects: [],
      skills: [],
      certifications: [],
      achievements: [],
      languages: [],
      custom: [],
      sections: RB.defaultSections()
    };
  };

  RB.sample = function () {
    var s = RB.blank();
    s.name = 'Software engineer resume';
    s.personal = {
      fullName: 'Alex Morgan',
      jobTitle: 'Full-Stack Software Engineer',
      email: 'alex.morgan@example.com',
      phone: '+1 555 014 2290',
      location: 'Austin, TX',
      website: 'alexmorgan.dev',
      linkedin: 'linkedin.com/in/alexmorgan',
      github: 'github.com/alexmorgan',
      photo: ''
    };
    s.summary =
      'Full-stack engineer with 4+ years of experience building fast, accessible web products. ' +
      'Led a checkout rewrite that lifted conversion by **18%** and cut page load time by 42%. ' +
      'Comfortable across React, Node.js and PostgreSQL, and happiest when shipping small, well-tested changes often.';
    s.experience = [
      {
        id: uid(), title: 'Senior Software Engineer', company: 'Northwind Commerce',
        location: 'Austin, TX', start: 'Mar 2022', end: 'Present',
        description:
          'Led a 5-person squad that rebuilt the checkout flow in React and TypeScript, raising conversion by **18%**\n' +
          'Cut average page load from 3.1s to 1.8s by introducing code splitting and an edge cache\n' +
          'Designed a payments service handling 40k requests per day with 99.98% uptime\n' +
          'Mentored 4 junior engineers and ran the weekly code review clinic'
      },
      {
        id: uid(), title: 'Software Engineer', company: 'Brightpath Labs',
        location: 'Remote', start: 'Jun 2020', end: 'Feb 2022',
        description:
          'Built a customer analytics dashboard used by 1,200+ teams, using Node.js, GraphQL and PostgreSQL\n' +
          'Reduced API response time by 55% by rewriting slow queries and adding indexes\n' +
          'Introduced automated end-to-end tests that caught 30+ regressions before release'
      }
    ];
    s.education = [
      {
        id: uid(), degree: 'B.S. in Computer Science', school: 'University of Texas at Austin',
        location: 'Austin, TX', start: '2016', end: '2020', grade: 'GPA 3.8 / 4.0',
        description: 'Dean\'s list for six semesters. Teaching assistant for Data Structures.'
      }
    ];
    s.projects = [
      {
        id: uid(), name: 'OpenTrail', link: 'github.com/alexmorgan/opentrail',
        tech: 'Next.js, PostgreSQL, Mapbox',
        description:
          'Open-source hiking route planner with 2,300+ GitHub stars\n' +
          'Offline-first design lets hikers download maps and log trips without signal'
      }
    ];
    s.skills = [
      { id: uid(), category: 'Languages', items: 'TypeScript, JavaScript, Python, SQL, Go' },
      { id: uid(), category: 'Frontend', items: 'React, Next.js, HTML, CSS, Tailwind' },
      { id: uid(), category: 'Backend', items: 'Node.js, GraphQL, PostgreSQL, Redis' },
      { id: uid(), category: 'Tools', items: 'Git, Docker, AWS, CI/CD, Jest' }
    ];
    s.certifications = [
      { id: uid(), name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', year: '2023' }
    ];
    s.achievements = [
      { id: uid(), text: 'Winner, Austin Hackathon 2021 (out of 120 teams)' }
    ];
    s.languages = [
      { id: uid(), language: 'English', level: 'Native' },
      { id: uid(), language: 'Spanish', level: 'Conversational' }
    ];
    return s;
  };

  /* Make sure any loaded / imported data has every field the app expects. */
  RB.normalize = function (data) {
    var base = RB.blank();
    if (!data || typeof data !== 'object') return base;
    var out = base;
    out.name = typeof data.name === 'string' ? data.name : base.name;
    out.meta = Object.assign(RB.defaultMeta(), data.meta || {});
    out.personal = Object.assign(base.personal, data.personal || {});
    out.summary = typeof data.summary === 'string' ? data.summary : '';
    ['experience', 'education', 'projects', 'skills', 'certifications', 'achievements', 'languages', 'custom']
      .forEach(function (k) {
        out[k] = Array.isArray(data[k]) ? data[k].map(function (it) {
          it = it && typeof it === 'object' ? it : {};
          if (!it.id) it.id = uid();
          return it;
        }) : [];
      });
    // sections: keep saved order/visibility, add any that are missing
    var saved = Array.isArray(data.sections) ? data.sections : [];
    var seen = {};
    var list = [];
    saved.forEach(function (s) {
      if (!s || !s.id || seen[s.id]) return;
      var isCustom = String(s.id).indexOf('custom_') === 0;
      var exists = isCustom
        ? out.custom.some(function (c) { return 'custom_' + c.id === s.id; })
        : SECTION_DEFS.some(function (d) { return d.id === s.id; });
      if (!exists) return;
      seen[s.id] = true;
      list.push({ id: s.id, title: String(s.title || ''), visible: s.visible !== false });
    });
    SECTION_DEFS.forEach(function (d) {
      if (!seen[d.id]) list.push({ id: d.id, title: d.title, visible: true });
    });
    out.custom.forEach(function (c) {
      if (!seen['custom_' + c.id]) list.push({ id: 'custom_' + c.id, title: c.title || 'Custom section', visible: true });
    });
    out.sections = list;
    return out;
  };

})(window.RB = window.RB || {});
