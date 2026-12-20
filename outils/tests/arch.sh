cd /home/claude; O=${1:-test/arch.jsonl}
run(){ timeout 900 python3 tests/sraid.py "$@" 3 >> $O 2>>test/raid.err; }
: > $O
run 2,14,1,12,125 2 atk & run 20,1,15,130,6 20 atk & wait
run 13,14,1,12,125 13 atk & run 14,5,1,12,125 17 atk & wait
run 15,14,1,12,125 4 atk & run 129,127,122,128,130 129 atk & wait
run 27,2,14,10,3 27 atk & run 38,127,122,128,130 2 atk & wait
echo DONE >> $O
