/**
 * タスク一覧画面(tasks/list.html)の非同期処理の入口。
 *
 * 絞り込み、並び替え、ステータス変更、削除の関数を、
 * task-list フォルダーのファイルから読み込んで設定する。
 */

import { registerSortHandler } from './task-list/sort.js';
import { registerFilterHandlers } from './task-list/filter.js';
import { registerStatusChangeHandler } from './task-list/status.js';
import { registerDeleteHandler } from './task-list/delete.js';

$(() => {
  registerSortHandler();
  registerFilterHandlers();
  registerStatusChangeHandler();
  registerDeleteHandler();
  showAlertMessage();
  registerPageShowHandler();
});

/**
 * サーバーから知らせの文を渡された場合に、ダイアログで表示する。
 *
 * 編集画面を開くときや保存するときにタスクが見つからず、
 * 一覧へ戻された場合に渡される。
 */
function showAlertMessage() {
  const message = $('body').data('alert-message');
  if (message) {
    window.alert(message);
  }
}

/**
 * bfcacheから一覧画面に戻ったときに、一覧画面を読み込み直す関数を設定する。
 *
 * 読み込み直すと、キーワードの欄とカテゴリのプルダウンは、
 * autocomplete="off"のため空と「すべて」に戻り、表には全件が表示される。
 */
function registerPageShowHandler() {
  $(window).on('pageshow', (event) => {
    // bfcacheが使われたかどうかで、戻った後の絞り込みの欄と表が変わらないよう、
    // bfcacheを使わずに戻ったときと同じく、画面を読み込み直す
    if (event.originalEvent.persisted) {
      window.location.reload();
    }
  });
}
