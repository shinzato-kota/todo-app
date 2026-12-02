/**
 * タスク一覧画面の、「≡」をつかんで行を並び替える部品(jQuery UIのsortable)。
 *
 * 部品を作る・作り直す・使えなくする処理を、このファイルにまとめる。
 */

import { isWaiting } from './state.js';

/**
 * 行を離したときに呼ぶ関数。
 *
 * 絞り込みで部品を作り直したときにも同じ関数を使うため、控えておく。
 * setUpSortable を呼ぶ前だけ null。
 *
 * @type {((function(): void)|null)}
 */
let reorderHandler = null;

/**
 * タスクの行を、「≡」をつかんでドラッグして並び替えられるようにする。
 *
 * @param {function(): void} onReorder 行を離したときに呼ぶ関数
 */
export function setUpSortable(onReorder) {
  reorderHandler = onReorder;
  createSortable();
}

/**
 * 並び替えの部品を作る。
 */
function createSortable() {
  $('.js-task-table tbody').sortable({
    handle: '.js-sort-handle',
    // つかんだ行に position: absolute が付くと、
    // セルの幅が中身の文字の量で決まるようになり縮むため、
    // 付く前に固定する。startでは間に合わない
    helper: (event, $row) => {
      $row.children().each((index, cell) => {
        $(cell).width($(cell).width());
      });
      return $row;
    },
    start: () => {
      // 押しただけで動かしていない間に絞り込みのリクエストを送ると、
      // 動かし始めたときにここへ来る
      // この中で直接取り消すとエラーになるため、後で取り消す
      if (isWaiting()) {
        setTimeout(cancelDragging);
      }
    },
    update: () => {
      // ドラッグの取り消しでもここへ来るため、レスポンスを待つ間は送らない
      if (!isWaiting()) {
        reorderHandler();
      }
    },
  });
}

/**
 * 並び替えの部品を作り直し、その間に表の行を入れ替える。
 *
 * @param {function(): void} replaceRows 表の行を入れ替える関数
 */
export function recreateSortable(replaceRows) {
  // 「≡」を押したまま行が消えた後に動かすと、jQuery UIの中でエラーになるため、
  // 作り直して押している状態を終わらせる
  $('.js-task-table tbody').sortable('destroy');
  replaceRows();
  createSortable();
}

/**
 * 行の並び替えを、使えるようにするか、使えないようにする。
 *
 * @param {boolean} enabled 使えるようにするなら true
 */
export function setSortableEnabled(enabled) {
  $('.js-task-table tbody').sortable(enabled ? 'enable' : 'disable');
}

/**
 * ドラッグしている途中なら、ドラッグを取り消して行を元の位置に戻す。
 */
export function cancelDragging() {
  // cancelはドラッグの後に呼んでも直前の並び替えを戻すため、
  // ドラッグ中（helperのクラスがある間）だけ呼ぶ
  if ($('.ui-sortable-helper').length > 0) {
    $('.js-task-table tbody').sortable('cancel');
  }
}

/**
 * 直前の並び替えを取り消し、行を元の位置に戻す。
 */
export function revertLastSort() {
  $('.js-task-table tbody').sortable('cancel');
}
