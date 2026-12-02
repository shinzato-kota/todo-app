/**
 * タスク一覧画面の、絞り込みの条件と、レスポンスを待つ状態。
 *
 * ほかのファイルは、変数を直接読み書きせず、ここの関数を使う。
 */

/**
 * 選んでいる絞り込みの条件。
 *
 * 空文字は「すべて」(条件を付けない)を表す。
 * 「すべて」には、絞り込みの欄のボタンの値(data-value="")と、
 * プルダウンの値(value="")をそのまま入れる。
 * キーはAPIの条件の名前と同じにする。
 *
 * @type {{status: string, due: string, priority: string, keyword: string, category: string}}
 */
const filterConditions = {
  status: '',
  due: '',
  priority: '',
  keyword: '',
  category: '',
};

/**
 * 絞り込み・並び替え・ステータス変更・削除のうち、
 * どれかのレスポンスを待っているかどうか。
 *
 * @type {boolean}
 */
let waiting = false;

/**
 * レスポンスを待つ間に絞り込みの条件が変わり、
 * レスポンスの後に絞り込みのリクエストを送る必要があるかどうか。
 *
 * @type {boolean}
 */
let filterDeferred = false;

/**
 * 絞り込みの条件を1つ変える。
 *
 * @param {string} condition 条件の名前(status、due、priority、keyword、category)
 * @param {string} value 条件の値。「すべて」は空文字
 */
export function setFilterCondition(condition, value) {
  filterConditions[condition] = value;
}

/**
 * 絞り込みの条件を、すべて「すべて」に戻す。
 */
export function resetFilterConditions() {
  Object.keys(filterConditions).forEach((condition) => {
    filterConditions[condition] = '';
  });
}

/**
 * 絞り込みをかけているかを返す。
 *
 * @returns {boolean} 「すべて」でない条件が1つでもあれば true
 */
export function isFilterApplied() {
  return Object.values(filterConditions).some((value) => value !== '');
}

/**
 * ステータスか期限の条件で絞り込んでいるかを返す。
 *
 * @returns {boolean} ステータスか期限の条件が「すべて」でなければ true
 */
export function isFilteredByStatusOrDue() {
  return filterConditions.status !== '' || filterConditions.due !== '';
}

/**
 * 選んでいる条件のうち、「すべて」でない条件だけを、APIへ送る形にする。
 *
 * @returns {Object} クエリ文字列にする条件
 */
export function buildFilterParams() {
  return Object.fromEntries(
    Object.entries(filterConditions).filter(([, value]) => value !== ''),
  );
}

/**
 * どれかのレスポンスを待っているかを返す。
 *
 * @returns {boolean} 待っていれば true
 */
export function isWaiting() {
  return waiting;
}

/**
 * レスポンスを待っているかどうかを変える。
 *
 * @param {boolean} value 待っていれば true
 */
export function setWaiting(value) {
  waiting = value;
}

/**
 * レスポンスの後に、絞り込みのリクエストを送る必要があることにする。
 */
export function deferFilter() {
  filterDeferred = true;
}

/**
 * レスポンスの後に、絞り込みのリクエストを送る必要があるかを返す。
 *
 * @returns {boolean} 送る必要があれば true
 */
export function isFilterDeferred() {
  return filterDeferred;
}

/**
 * レスポンスの後に、絞り込みのリクエストを送る必要がないことに戻す。
 */
export function clearDeferredFilter() {
  filterDeferred = false;
}
