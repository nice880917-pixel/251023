/**
 * 사회정서·마음건강 교육 지원 사업 만족도 및 성과 설문 (교원·학생·학부모)
 *
 * 사용 방법
 *  1. https://script.google.com 에서 [새 프로젝트]를 엽니다.
 *  2. 기본 코드를 모두 지우고 이 파일 내용을 붙여 넣습니다.
 *  3. 아래 CONFIG의 사업명·기관명·연도를 학교/교육청에 맞게 고칩니다.
 *  4. 위쪽 함수 선택에서 createAllSurveys 를 고르고 ▶ 실행을 누릅니다.
 *     (처음 한 번은 권한 승인 창이 뜹니다: 내 드라이브에 폼·시트를 만드는 권한)
 *  5. [실행 로그]에 폼 3개의 편집 링크·응답 링크와 응답 시트 링크가 나옵니다.
 *
 * 만들어지는 것
 *  - 드라이브 폴더 1개
 *  - 구글폼 3개 (교원용, 학생용, 학부모용)
 *  - 응답 스프레드시트 1개 (폼별로 탭이 따로 생깁니다)
 */

const CONFIG = {
  projectName: '사회정서·마음건강 교육 지원 사업',
  organizer: 'OO교육청',   // 예: 'OO교육지원청', 'OO학교'
  year: 2026,
  minutes: 5,             // 안내문에 표시할 예상 응답 시간(분)
};

// 5점 척도 (교원·학부모용)
const SCALE_ADULT = ['전혀 그렇지 않다', '그렇지 않다', '보통이다', '그렇다', '매우 그렇다'];
// 5점 척도 (학생용: 쉬운 말 + 그림)
const SCALE_STUDENT = ['😞 전혀 아니에요', '🙁 아니에요', '😐 보통이에요', '🙂 그래요', '😄 정말 그래요'];

function createAllSurveys() {
  const title = CONFIG.year + ' ' + CONFIG.projectName;
  const folder = DriveApp.createFolder(title + ' 만족도·성과 설문');
  const sheet = SpreadsheetApp.create(title + ' 설문 응답 모음');

  const forms = [
    ['교원용', buildTeacherForm_(title)],
    ['학생용', buildStudentForm_(title)],
    ['학부모용', buildParentForm_(title)],
  ];

  forms.forEach(function (pair) {
    const form = pair[1];
    form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
    DriveApp.getFileById(form.getId()).moveTo(folder);
  });
  DriveApp.getFileById(sheet.getId()).moveTo(folder);

  Logger.log('📁 폴더: ' + folder.getUrl());
  Logger.log('📊 응답 시트: ' + sheet.getUrl());
  forms.forEach(function (pair) {
    Logger.log('──── ' + pair[0] + ' ────');
    Logger.log('  응답 링크(배포용): ' + pair[1].getPublishedUrl());
    Logger.log('  편집 링크: ' + pair[1].getEditUrl());
  });
}

/* ───────────────────────── 교원용 ───────────────────────── */
function buildTeacherForm_(title) {
  const form = newForm_(
    title + ' 만족도·성과 설문 (교원용)',
    '선생님, 한 해 동안 ' + CONFIG.projectName + '에 함께해 주셔서 감사합니다.\n' +
    '이 설문은 사업의 운영 만족도와 학생·학급의 변화를 살펴보고, 내년 사업을 개선하기 위해 실시합니다.\n\n' +
    '• 응답 시간: 약 ' + CONFIG.minutes + '분\n' +
    '• 이름·학교명은 수집하지 않으며, 응답은 통계 목적으로만 사용됩니다.\n' +
    '• 문의: ' + CONFIG.organizer,
    '소중한 의견 감사합니다. 보내주신 의견은 내년 사업 개선에 꼭 반영하겠습니다.'
  );

  form.addSectionHeaderItem().setTitle('1. 기본 정보');
  choice_(form, '근무 학교급', ['초등학교', '중학교', '고등학교', '특수학교'], true);
  choice_(form, '담당 역할', ['담임교사', '교과(전담)교사', '비교과교사(상담·보건·사서 등)', '관리자', '기타'], true);
  checkbox_(form, '사업에 참여한 형태 (모두 선택)',
    ['수업에 적용', '학급 단위 프로그램 운영', '교원 연수 참여', '학부모 프로그램 연계', '전문적 학습공동체 활동', '기타'], true);

  form.addPageBreakItem().setTitle('2. 운영 만족도');
  grid_(form, '사업 운영에 대한 생각을 골라 주세요.', [
    '사업의 목적과 내용이 학교 현장에 적합했다',
    '제공된 연수가 수업에 적용하는 데 도움이 되었다',
    '제공된 교수·학습 자료(활동지, 교구 등)가 충분하고 유용했다',
    '운영 시기와 일정이 적절했다',
    '교육청(교육지원청)의 지원과 소통이 원활했다',
    '전반적으로 이 사업에 만족한다',
  ], SCALE_ADULT);

  form.addPageBreakItem().setTitle('3. 학생·학급의 변화');
  grid_(form, '사업 참여 후 학생과 학급에서 느낀 변화를 골라 주세요.', [
    '학생들이 자신의 감정을 알아차리고 말로 표현하는 일이 늘었다',
    '갈등 상황에서 대화로 해결하려는 모습이 늘었다',
    '서로 돕고 존중하는 학급 분위기가 형성되었다',
    '도움이 필요한 학생을 더 일찍 발견하고 상담·지원으로 연계할 수 있었다',
    '다양한 특성의 학생(특수교육대상, 다문화, 학습 지원 필요 학생 등)도 함께 참여할 수 있었다',
  ], SCALE_ADULT);

  form.addPageBreakItem().setTitle('4. 교사 자신의 변화와 업무 부담');
  grid_(form, '선생님 자신에 대한 생각을 골라 주세요.', [
    '학생의 정서·관계 문제를 지도하는 데 자신감이 생겼다',
    '이 사업이 나의 마음건강(소진 예방)에도 도움이 되었다',
    '사업 운영에 따른 행정업무 부담은 적절한 수준이었다',
    '내년에도 이 사업에 참여할 의향이 있다',
  ], SCALE_ADULT);

  form.addPageBreakItem().setTitle('5. 의견');
  paragraph_(form, '가장 도움이 되었던 활동이나 지원은 무엇인가요?');
  paragraph_(form, '개선이 필요한 점이나 추가로 필요한 지원이 있다면 적어 주세요.');
  return form;
}

/* ───────────────────────── 학생용 ───────────────────────── */
function buildStudentForm_(title) {
  const form = newForm_(
    title + ' 설문 (학생용)',
    '안녕하세요! 올해 학교에서 한 "마음 수업(활동)"에 대해 여러분의 생각을 듣고 싶어요.\n' +
    '정답은 없어요. 솔직하게 느낀 대로 골라 주세요.\n\n' +
    '• 걸리는 시간: 약 ' + CONFIG.minutes + '분\n' +
    '• 이름은 쓰지 않아요. 누가 어떻게 답했는지 아무도 알 수 없어요.',
    '참여해 줘서 고마워요! 😊\n\n' +
    '고민이 있거나 마음이 힘들 때는 혼자 참지 말고 언제든 이야기해 주세요.\n' +
    '• 담임 선생님, 학교 Wee클래스(상담실) 선생님\n' +
    '• 청소년상담전화 ☎ 1388 (24시간)'
  );

  form.addSectionHeaderItem().setTitle('1. 나에 대해');
  choice_(form, '나는 지금', ['초등학생', '중학생', '고등학생'], true);
  form.addListItem().setTitle('학년').setChoiceValues(['1학년', '2학년', '3학년', '4학년', '5학년', '6학년']).setRequired(true);

  form.addPageBreakItem().setTitle('2. 마음 수업(활동)은 어땠나요?');
  grid_(form, '나와 가장 가까운 것을 골라 주세요.', [
    '마음 수업(활동)이 재미있었어요',
    '배운 내용을 생활에서 써 본 적이 있어요',
    '전체적으로 마음 수업(활동)이 좋았어요',
  ], SCALE_STUDENT);

  form.addPageBreakItem().setTitle('3. 나는 이렇게 달라졌어요');
  grid_(form, '마음 수업(활동)을 하고 난 뒤의 나를 생각하며 골라 주세요.', [
    '내 기분이나 감정이 어떤지 더 잘 알게 되었어요',
    '화나거나 속상할 때 마음을 가라앉히는 방법을 알아요',
    '내 마음을 친구나 어른에게 말로 표현할 수 있어요',
    '친구의 마음을 이해하려고 노력해요',
    '친구와 다퉜을 때 대화로 풀려고 해요',
    '우리 반은 서로 돕고 존중하는 분위기예요',
    '힘들 때 도움을 요청할 수 있는 어른이 학교에 있어요',
  ], SCALE_STUDENT);

  form.addPageBreakItem().setTitle('4. 하고 싶은 말');
  paragraph_(form, '가장 기억에 남는 활동은 무엇인가요?');
  paragraph_(form, '앞으로 더 해 보고 싶은 활동이나 바라는 점이 있나요?');
  return form;
}

/* ───────────────────────── 학부모용 ───────────────────────── */
function buildParentForm_(title) {
  const form = newForm_(
    title + ' 만족도 설문 (학부모용)',
    '학부모님, 안녕하십니까.\n' +
    '올해 학교에서 운영한 ' + CONFIG.projectName + '(감정 이해, 관계 맺기, 마음건강 활동)에 대한 의견을 여쭙고자 합니다.\n' +
    '보내주신 의견은 자녀들이 더 건강하게 성장할 수 있도록 내년 교육을 개선하는 데 활용됩니다.\n\n' +
    '• 응답 시간: 약 ' + CONFIG.minutes + '분\n' +
    '• 성함 등 개인정보는 수집하지 않습니다.\n' +
    '• 자녀가 여러 명이면 한 자녀를 기준으로 응답해 주십시오.\n' +
    '• 문의: ' + CONFIG.organizer,
    '바쁘신 가운데 응답해 주셔서 감사합니다.'
  );

  form.addSectionHeaderItem().setTitle('1. 기본 정보');
  choice_(form, '자녀의 학교급', ['초등학교', '중학교', '고등학교', '특수학교'], true);
  checkbox_(form, '사업과 관련해 경험한 것 (모두 선택)',
    ['가정통신문·안내 자료 확인', '학부모 연수·특강 참여', '가정 연계 활동(과제·대화 카드 등) 참여', '해당 없음'], true);

  form.addPageBreakItem().setTitle('2. 만족도와 자녀의 변화');
  grid_(form, '학부모님의 생각과 가장 가까운 것을 골라 주십시오.', [
    '학교의 사회정서·마음건강 교육에 대해 충분히 안내받았다',
    '이 교육이 자녀에게 필요하다고 생각한다',
    '자녀가 학교에서 한 마음 관련 활동을 집에서 이야기한 적이 있다',
    '자녀가 자신의 감정을 표현하는 모습이 좋아졌다',
    '자녀의 친구 관계나 학교생활에 긍정적인 변화가 있었다',
    '가정에서 자녀의 마음을 살피고 대화하는 데 도움이 되었다',
    '전반적으로 이 사업에 만족한다',
    '앞으로도 이 교육이 계속 운영되기를 바란다',
  ], SCALE_ADULT);

  form.addPageBreakItem().setTitle('3. 의견');
  checkbox_(form, '학부모를 위해 더 필요한 지원이 있다면 골라 주십시오. (모두 선택)',
    ['자녀 마음건강 이해 연수', '부모-자녀 대화법 안내', '상담 기관 연계 안내', '온라인 자료(영상·카드뉴스) 제공', '기타'], false);
  paragraph_(form, '좋았던 점이나 바라는 점을 자유롭게 적어 주십시오.');
  return form;
}

/* ───────────────────────── 공통 도우미 ───────────────────────── */
function newForm_(title, description, confirmation) {
  const form = FormApp.create(title);
  form.setDescription(description)
      .setConfirmationMessage(confirmation)
      .setProgressBar(true)
      .setAllowResponseEdits(false)
      .setShowLinkToRespondAgain(false);
  // 학교(Workspace) 계정에서 만들면 기본값이 '같은 도메인만 응답'일 수 있어
  // 학부모도 로그인 없이 응답할 수 있도록 해제합니다. (개인 계정에서는 건너뜀)
  try { form.setRequireLogin(false); } catch (e) { /* 개인 Gmail 계정 */ }
  return form;
}

function choice_(form, title, choices, required) {
  return form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(required);
}

function checkbox_(form, title, choices, required) {
  return form.addCheckboxItem().setTitle(title).setChoiceValues(choices).setRequired(required);
}

function grid_(form, title, rows, columns) {
  return form.addGridItem().setTitle(title).setRows(rows).setColumns(columns).setRequired(true);
}

function paragraph_(form, title) {
  return form.addParagraphTextItem().setTitle(title).setRequired(false);
}
