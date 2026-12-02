/**
 * タスク一覧画面の、行の並び替え。
 */

import { reorderTasks } from './api.js';
import { startWaiting, finishWaiting } from './requests.js';
import { setUpSortable, revertLastSort } from './sortable-rows.js';

/**
 * タスクの行を「≡」で並び替えられるようにし、
 * 行を離したときに、並びを保存するリクエストを送る関数を設定する。
 */
export function registerSortHandler() {
  setUpSortable(sendReorderRequest);
}

/**
 * 今の行の並びを、並び替えのAPIへ送る。
 *
 * 一覧が古くなっていた場合(409)は、知らせを出して画面を再読み込みする。
 * それ以外で失敗した場合は、知らせを出して行を元の位置に戻す。
 */
function sendReorderRequest() {
  const taskIds = $('.js-task-table tbody tr')
    .map((index, row) => $(row).data('task-id'))
    .get();

  startWaiting();

  reorderTasks(taskIds)
    .done(finishWaiting)
    .fail((jqXHR) => {
      // 409は、別のタブでタスクを足したり消したりした後に、
      // 古い画面で並び替え、送ったIDが今のタスクと合わないとき
      if (jqXHR.status === 409) {
        // 再読み込みで一覧を取り直すため、止めた操作は戻さず、
        // 待っている絞り込みも送らない
        window.alert('並び替えに失敗しました。画面を再読み込みします。');
        window.location.reload();
        return;
      }
      window.alert('並び替えに失敗しました。');
      revertLastSort();
      finishWaiting();
    });
}
