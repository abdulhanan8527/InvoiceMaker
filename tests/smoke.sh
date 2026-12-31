#!/usr/bin/env bash
# End-to-end API smoke test against a running server
set -e
B=${1:-localhost:3456}
J='-H Content-Type:application/json'

echo "== business login =="
curl -s -c /tmp/biz.jar $J -X POST $B/api/auth/login -d '{"email":"demo@amazingb.mu","password":"demo1234"}'; echo

echo "== bad password rejected =="
curl -s -o /dev/null -w "%{http_code} (expect 401)\n" $J -X POST $B/api/auth/login -d '{"email":"demo@amazingb.mu","password":"wrong"}'

echo "== dashboard =="
curl -s -b /tmp/biz.jar $B/api/dashboard | head -c 200; echo

echo "== lists =="
for ep in customers products locations payments invoices "invoices?status=overdue"; do
  printf "%-28s %s rows\n" "$ep" "$(curl -s -b /tmp/biz.jar "$B/api/$ep" | grep -o '"id"' | wc -l)"
done

echo "== create customer =="
CID=$(curl -s -b /tmp/biz.jar $J -X POST $B/api/customers -d '{"name":"Smoke Test Co","email":"smoke@test.mu","phone":"+230 5000 0000"}' | grep -o '"id":[0-9]*' | cut -d: -f2)
echo "customer id=$CID"

echo "== create invoice (draft->sent) =="
IID=$(curl -s -b /tmp/biz.jar $J -X POST $B/api/invoices -d "{\"customer_id\":$CID,\"tax_rate\":15,\"status\":\"sent\",\"items\":[{\"description\":\"Widget\",\"qty\":3,\"price\":100}]}" | grep -o '"id":[0-9]*' | cut -d: -f2)
echo "invoice id=$IID"
curl -s -b /tmp/biz.jar $B/api/invoices/$IID | python3 -c "import json,sys; d=json.load(sys.stdin); print('total:',d['total'],'status:',d['status'],'items:',len(d['items']))"

echo "== record partial payment (200 of 345) =="
curl -s -b /tmp/biz.jar $J -X POST $B/api/payments -d "{\"invoice_id\":$IID,\"amount\":200,\"method\":\"mcb_juice\",\"reference\":\"SMOKE-1\"}"; echo

echo "== record full balance =="
curl -s -b /tmp/biz.jar $J -X POST $B/api/payments -d "{\"invoice_id\":$IID,\"amount\":145,\"method\":\"bank_transfer\"}"; echo
curl -s -b /tmp/biz.jar $B/api/invoices/$IID | python3 -c "import json,sys; d=json.load(sys.stdin); print('paid_total:',d['paid_total'],'status:',d['status'],'(expect paid)')"

echo "== cleanup: delete test invoice & customer =="
curl -s -b /tmp/biz.jar -X DELETE $B/api/invoices/$IID > /dev/null
curl -s -b /tmp/biz.jar -X DELETE $B/api/customers/$CID > /dev/null
echo done

echo "== business user blocked from admin API =="
curl -s -o /dev/null -w "%{http_code} (expect 403)\n" -b /tmp/biz.jar $B/api/admin

echo "== admin login + platform data =="
curl -s -c /tmp/adm.jar $J -X POST $B/api/auth/login -d '{"email":"admin@amazingb.mu","password":"admin1234"}'; echo
curl -s -b /tmp/adm.jar $B/api/admin | python3 -c "import json,sys; d=json.load(sys.stdin); s=d['stats']; print('businesses:',s['businesses'],'invoices:',s['invoices'],'active_subs:',s['active_subs'])"

echo "== unauthenticated API blocked =="
curl -s -o /dev/null -w "%{http_code} (expect 401)\n" $B/api/invoices

echo "ALL SMOKE TESTS DONE"
