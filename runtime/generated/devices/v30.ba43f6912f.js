import deviceData from './v30.device.ir.json' with { type: 'json' };
const definition = deviceData;
definition.compiledMethods = (() => {
    const cppMin = (a, b) => (b < a ? b : a);
    const cppMax = (a, b) => (a < b ? b : a);
    // An aggregate initializer's struct, marked as one (execute.ts's
    // isGeneratedStruct) through its prototype: like generatedStruct's
    // non-enumerable marker, field walks and spreads never see it, and a
    // literal with a prototype costs nothing next to defineProperty.
    const cppStructPrototype = { [Symbol.for('mamekit.struct')]: true };
    // CALL_METHOD through a table of method names: each entry's emitted method,
    // resolved once and again only if that entry's name changes (see the
    // CALL_METHOD emission). The last table is held, as a core keeps one until
    // its mode changes.
    const cppDispatch = new WeakMap();
    let cppLastTable, cppLastEntry;
    const cppMethodAt = (table, index) => {
        if (!Array.isArray(table))
            return undefined;
        let entry = table === cppLastTable ? cppLastEntry : undefined;
        if (!entry) {
            entry = cppDispatch.get(table);
            if (!entry)
                cppDispatch.set(table, entry = { names: new Array(table.length), methods: new Array(table.length) });
            cppLastTable = table;
            cppLastEntry = entry;
        }
        const name = table[index];
        if (entry.names[index] === name && name !== undefined)
            return entry.methods[index];
        entry.names[index] = name;
        return entry.methods[index] = typeof name === 'string' ? __methodTable[name] : undefined;
    };
    // execute.ts's clearGeneratedStruct, field names read once per struct.
    const cppUnionElements = Symbol.for('mamekit.unionElements');
    // A union field's pointer carries its lane on its path (execute.ts
    // UNION_LANE): the TMS34010's `int32_t *rd = &AREG(n)`, once an instruction.
    const cppUnionLane = Symbol.for('mamekit.unionLane');
    const cppBigEndianWords = Symbol.for('mamekit.bigEndianWords');
    const cppStructKeys = new WeakMap();
    const cppClearStruct = (target, value) => {
        let keys = cppStructKeys.get(target);
        if (!keys)
            cppStructKeys.set(target, keys = Object.keys(target));
        for (let index = 0; index < keys.length; index++) {
            const key = keys[index];
            const field = target[key];
            if (ArrayBuffer.isView(field) || Array.isArray(field))
                field.fill(value);
            else if (field && typeof field === 'object')
                cppClearStruct(field, value);
            else
                target[key] = value;
        }
    };
    // memset: typed memory fills in place; a plain array of numbers is set
    // element by element (as the interpreter's fillGeneratedMemory writes it,
    // count elements from 0); an array holding structs, or a pointer into a
    // plain array, goes to the interpreter's rule, which clears each struct.
    const cppMemset = (runtime, target, value, count) => {
        const bytes = Number(count);
        if (Array.isArray(target)) {
            for (let index = 0; index < bytes; index++) {
                const element = target[index];
                if (element !== null && typeof element === 'object') {
                    // A struct element is cleared field by field (cppClearStruct);
                    // anything else array-like takes the interpreter's rule.
                    if (ArrayBuffer.isView(element) || Array.isArray(element) || element[cppUnionElements] === true) {
                        return runtime.macro("memset", target, value, bytes);
                    }
                    cppClearStruct(element, value);
                    continue;
                }
                target[index] = value;
            }
            return target;
        }
        if (Array.isArray(target?.source))
            return runtime.macro("memset", target, value, bytes);
        if (target?.generatedPointer) {
            const width = target.source.BYTES_PER_ELEMENT ?? 1;
            target.source.fill(value, target.offset, target.offset + Math.ceil(bytes / width));
            return target;
        }
        target.fill(value, 0, bytes);
        return target;
    };
    // A 64-bit local held as two unsigned 32-bit halves (splitWideLocals):
    // the halves of any value, and unsigned 64-bit shifts of a pair, exactly as
    // execute.ts's wide operators answer them (a shift of 64 or more is 0).
    const cppLo64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v)) : (Number(v) >>> 0);
    const cppHi64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v >> 32n)) : (Math.floor(Number(v) / 4294967296) >>> 0);
    const cppShl64Lo = (lo, hi, s) => s < 0 ? cppShr64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? (lo << s) >>> 0 : 0;
    const cppShl64Hi = (lo, hi, s) => s < 0 ? cppShr64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : s < 64 ? (lo << (s - 32)) >>> 0 : 0;
    const cppShr64Lo = (lo, hi, s) => s < 0 ? cppShl64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? ((lo >>> s) | (hi << (32 - s))) >>> 0 : s < 64 ? hi >>> (s - 32) : 0;
    const cppShr64Hi = (lo, hi, s) => s < 0 ? cppShl64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? hi >>> s : 0;
    const cppStringText = (value) => typeof value === 'string' ? value
        : typeof value === 'number' || typeof value === 'boolean' ? String(Number(value))
            : value === undefined || value === null ? '' : String(value);
    const __mame_table_0 = ["i_add_br8", "i_add_wr16", "i_add_r8b", "i_add_r16w", "i_add_ald8", "i_add_axd16", "i_push_es", "i_pop_es", "i_or_br8", "i_or_wr16", "i_or_r8b", "i_or_r16w", "i_or_ald8", "i_or_axd16", "i_push_cs", "i_pre_nec", "i_adc_br8", "i_adc_wr16", "i_adc_r8b", "i_adc_r16w", "i_adc_ald8", "i_adc_axd16", "i_push_ss", "i_pop_ss", "i_sbb_br8", "i_sbb_wr16", "i_sbb_r8b", "i_sbb_r16w", "i_sbb_ald8", "i_sbb_axd16", "i_push_ds", "i_pop_ds", "i_and_br8", "i_and_wr16", "i_and_r8b", "i_and_r16w", "i_and_ald8", "i_and_axd16", "i_es", "i_daa", "i_sub_br8", "i_sub_wr16", "i_sub_r8b", "i_sub_r16w", "i_sub_ald8", "i_sub_axd16", "i_cs", "i_das", "i_xor_br8", "i_xor_wr16", "i_xor_r8b", "i_xor_r16w", "i_xor_ald8", "i_xor_axd16", "i_ss", "i_aaa", "i_cmp_br8", "i_cmp_wr16", "i_cmp_r8b", "i_cmp_r16w", "i_cmp_ald8", "i_cmp_axd16", "i_ds", "i_aas", "i_inc_ax", "i_inc_cx", "i_inc_dx", "i_inc_bx", "i_inc_sp", "i_inc_bp", "i_inc_si", "i_inc_di", "i_dec_ax", "i_dec_cx", "i_dec_dx", "i_dec_bx", "i_dec_sp", "i_dec_bp", "i_dec_si", "i_dec_di", "i_push_ax", "i_push_cx", "i_push_dx", "i_push_bx", "i_push_sp", "i_push_bp", "i_push_si", "i_push_di", "i_pop_ax", "i_pop_cx", "i_pop_dx", "i_pop_bx", "i_pop_sp", "i_pop_bp", "i_pop_si", "i_pop_di", "i_pusha", "i_popa", "i_chkind", "i_invalid", "i_repnc", "i_repc", "i_invalid", "i_invalid", "i_push_d16", "i_imul_d16", "i_push_d8", "i_imul_d8", "i_insb", "i_insw", "i_outsb", "i_outsw", "i_jo", "i_jno", "i_jc", "i_jnc", "i_jz", "i_jnz", "i_jce", "i_jnce", "i_js", "i_jns", "i_jp", "i_jnp", "i_jl", "i_jnl", "i_jle", "i_jnle", "i_80pre", "i_81pre", "i_82pre", "i_83pre", "i_test_br8", "i_test_wr16", "i_xchg_br8", "i_xchg_wr16", "i_mov_br8", "i_mov_wr16", "i_mov_r8b", "i_mov_r16w", "i_mov_wsreg", "i_lea", "i_mov_sregw", "i_popw", "i_nop", "i_xchg_axcx", "i_xchg_axdx", "i_xchg_axbx", "i_xchg_axsp", "i_xchg_axbp", "i_xchg_axsi", "i_xchg_axdi", "i_cbw", "i_cwd", "i_call_far", "i_wait", "i_pushf", "i_popf", "i_sahf", "i_lahf", "i_mov_aldisp", "i_mov_axdisp", "i_mov_dispal", "i_mov_dispax", "i_movsb", "i_movsw", "i_cmpsb", "i_cmpsw", "i_test_ald8", "i_test_axd16", "i_stosb", "i_stosw", "i_lodsb", "i_lodsw", "i_scasb", "i_scasw", "i_mov_ald8", "i_mov_cld8", "i_mov_dld8", "i_mov_bld8", "i_mov_ahd8", "i_mov_chd8", "i_mov_dhd8", "i_mov_bhd8", "i_mov_axd16", "i_mov_cxd16", "i_mov_dxd16", "i_mov_bxd16", "i_mov_spd16", "i_mov_bpd16", "i_mov_sid16", "i_mov_did16", "i_rotshft_bd8", "i_rotshft_wd8", "i_ret_d16", "i_ret", "i_les_dw", "i_lds_dw", "i_mov_bd8", "i_mov_wd16", "i_enter", "i_leave", "i_retf_d16", "i_retf", "i_int3", "i_int", "i_into", "i_iret", "i_rotshft_b", "i_rotshft_w", "i_rotshft_bcl", "i_rotshft_wcl", "i_aam", "i_aad", "i_setalc", "i_trans", "i_fpo", "i_fpo", "i_fpo", "i_fpo", "i_fpo", "i_fpo", "i_fpo", "i_fpo", "i_loopne", "i_loope", "i_loop", "i_jcxz", "i_inal", "i_inax", "i_outal", "i_outax", "i_call_d16", "i_jmp_d16", "i_jmp_far", "i_jmp_d8", "i_inaldx", "i_inaxdx", "i_outdxal", "i_outdxax", "i_lock", "i_invalid", "i_repne", "i_repe", "i_hlt", "i_cmc", "i_f6pre", "i_f7pre", "i_clc", "i_stc", "i_di", "i_ei", "i_cld", "i_std", "i_fepre", "i_ffpre"];
    const __mame_table_1 = ["EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_000", "EA_001", "EA_002", "EA_003", "EA_004", "EA_005", "EA_006", "EA_007", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_100", "EA_101", "EA_102", "EA_103", "EA_104", "EA_105", "EA_106", "EA_107", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207", "EA_200", "EA_201", "EA_202", "EA_203", "EA_204", "EA_205", "EA_206", "EA_207"];
    const __mame_table_2 = [18, 19, 19];
    const __mame_table_3 = [14, 19, 19];
    const __mame_table_4 = [3, 10, 10];
    const __mame_table_5 = [0, 2, 4, 6, 1, 3, 5, 7];
    const __mame_table_6 = [0, 1, 2, 3, 4, 5, 6, 7];
    const __mame_table_7 = ["i_nop_80", "i_lxib_80", "i_staxb_80", "i_inxb_80", "i_inrb_80", "i_dcrb_80", "i_mvib_80", "i_rlc_80", "i_nop_80", "i_dadb_80", "i_ldaxb_80", "i_dcxb_80", "i_inrc_80", "i_dcrc_80", "i_mvic_80", "i_rrc_80", "i_nop_80", "i_lxid_80", "i_staxd_80", "i_inxd_80", "i_inrd_80", "i_dcrd_80", "i_mvid_80", "i_ral_80", "i_nop_80", "i_dadd_80", "i_ldaxd_80", "i_dcxd_80", "i_inre_80", "i_dcre_80", "i_mvie_80", "i_rar_80", "i_nop_80", "i_lxih_80", "i_shld_80", "i_inxh_80", "i_inrh_80", "i_dcrh_80", "i_mvih_80", "i_daa_80", "i_nop_80", "i_dadh_80", "i_lhld_80", "i_dcxh_80", "i_inrl_80", "i_dcrl_80", "i_mvil_80", "i_cma_80", "i_nop_80", "i_lxis_80", "i_sta_80", "i_inxs_80", "i_inrm_80", "i_dcrm_80", "i_mvim_80", "i_stc_80", "i_nop_80", "i_dads_80", "i_lda_80", "i_dcxs_80", "i_inra_80", "i_dcra_80", "i_mvia_80", "i_cmc_80", "i_movbb_80", "i_movbc_80", "i_movbd_80", "i_movbe_80", "i_movbh_80", "i_movbl_80", "i_movbm_80", "i_movba_80", "i_movcb_80", "i_movcc_80", "i_movcd_80", "i_movce_80", "i_movch_80", "i_movcl_80", "i_movcm_80", "i_movca_80", "i_movdb_80", "i_movdc_80", "i_movdd_80", "i_movde_80", "i_movdh_80", "i_movdl_80", "i_movdm_80", "i_movda_80", "i_moveb_80", "i_movec_80", "i_moved_80", "i_movee_80", "i_moveh_80", "i_movel_80", "i_movem_80", "i_movea_80", "i_movhb_80", "i_movhc_80", "i_movhd_80", "i_movhe_80", "i_movhh_80", "i_movhl_80", "i_movhm_80", "i_movha_80", "i_movlb_80", "i_movlc_80", "i_movld_80", "i_movle_80", "i_movlh_80", "i_movll_80", "i_movlm_80", "i_movla_80", "i_movmb_80", "i_movmc_80", "i_movmd_80", "i_movme_80", "i_movmh_80", "i_movml_80", "i_hlt_80", "i_movma_80", "i_movab_80", "i_movac_80", "i_movad_80", "i_movae_80", "i_movah_80", "i_moval_80", "i_movam_80", "i_movaa_80", "i_addb_80", "i_addc_80", "i_addd_80", "i_adde_80", "i_addh_80", "i_addl_80", "i_addm_80", "i_adda_80", "i_adcb_80", "i_adcc_80", "i_adcd_80", "i_adce_80", "i_adch_80", "i_adcl_80", "i_adcm_80", "i_adca_80", "i_subb_80", "i_subc_80", "i_subd_80", "i_sube_80", "i_subh_80", "i_subl_80", "i_subm_80", "i_suba_80", "i_sbbb_80", "i_sbbc_80", "i_sbbd_80", "i_sbbe_80", "i_sbbh_80", "i_sbbl_80", "i_sbbm_80", "i_sbba_80", "i_anab_80", "i_anac_80", "i_anad_80", "i_anae_80", "i_anah_80", "i_anal_80", "i_anam_80", "i_anaa_80", "i_xrab_80", "i_xrac_80", "i_xrad_80", "i_xrae_80", "i_xrah_80", "i_xral_80", "i_xram_80", "i_xraa_80", "i_orab_80", "i_orac_80", "i_orad_80", "i_orae_80", "i_orah_80", "i_oral_80", "i_oram_80", "i_oraa_80", "i_cmpb_80", "i_cmpc_80", "i_cmpd_80", "i_cmpe_80", "i_cmph_80", "i_cmpl_80", "i_cmpm_80", "i_cmpa_80", "i_rnz_80", "i_popb_80", "i_jnz_80", "i_jmp_80", "i_cnz_80", "i_pushb_80", "i_adi_80", "i_rst0_80", "i_rz_80", "i_ret_80", "i_jz_80", "i_jmp_80", "i_cz_80", "i_call_80", "i_aci_80", "i_rst1_80", "i_rnc_80", "i_popd_80", "i_jnc_80", "i_out_80", "i_cnc_80", "i_pushd_80", "i_sui_80", "i_rst2_80", "i_rc_80", "i_ret_80", "i_jc_80", "i_in_80", "i_cc_80", "i_call_80", "i_sbi_80", "i_rst3_80", "i_rpo_80", "i_poph_80", "i_jpo_80", "i_xthl_80", "i_cpo_80", "i_pushh_80", "i_ani_80", "i_rst4_80", "i_rpe_80", "i_pchl_80", "i_jpe_80", "i_xchg_80", "i_cpe_80", "i_calln_80", "i_xri_80", "i_rst5_80", "i_rp_80", "i_popf_80", "i_jp_80", "i_di_80", "i_cp_80", "i_pushf_80", "i_ori_80", "i_rst6_80", "i_rm_80", "i_sphl_80", "i_jm_80", "i_ei_80", "i_cm_80", "i_call_80", "i_cpi_80", "i_rst7_80"];
    function method_v33_translate(runtime, addr) {
        const members = runtime.members;
        const h_m_v33_transtable = members.m_v33_transtable ?? 0;
        if ((members.m_xa ?? 0)) {
            return ((((((((runtime.readIndex(h_m_v33_transtable, ((((addr) >>> (14))) & (63)))) >>> 0)) << (14))) | (((addr) & (16383))))) >>> 0);
        }
        else {
            return ((((addr) & (1048575))) >>> 0);
        }
    }
    function method_EA_000(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[3]) + (h_m_regs.w[6]))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_001(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[3]) + (h_m_regs.w[7]))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_002(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[5]) + (h_m_regs.w[6]))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_003(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[5]) + (h_m_regs.w[7]))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_004(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((h_m_regs.w[6]) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_005(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((h_m_regs.w[7]) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_006(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((method_fetch(runtime)) & 0xffff);
        members.m_EO = ((((members.m_EO) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_fetch(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_dr8"];
        let __t0, __t1;
        const h_m_sregs = members.m_sregs ?? 0;
        method_prefetch(runtime);
        return (((typeof (__t1 = members.m_dr8) === 'function' ? __t1(((((h_m_sregs[1]) << (4))) + ((__t0 = (members.m_ip ?? 0), members.m_ip = ((((members.m_ip) + (1))) & 0xffff), __t0)))) : ((__L0 ?? globalThis.mamekitMissingCall?.("m_dr8")) ? __L0(((((h_m_sregs[1]) << (4))) + ((__t0 = (members.m_ip ?? 0), members.m_ip = ((((members.m_ip) + (1))) & 0xffff), __t0)))) : runtime.macro("m_dr8", ((((h_m_sregs[1]) << (4))) + ((__t0 = (members.m_ip ?? 0), members.m_ip = ((((members.m_ip) + (1))) & 0xffff), __t0))))))) & 0xff);
    }
    function method_prefetch(runtime) {
        const members = runtime.members;
        members.m_prefetch_count = ((((members.m_prefetch_count) - (1))) | 0);
    }
    function method_EA_007(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((h_m_regs.w[3]) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_100(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((((h_m_regs.w[3]) + (h_m_regs.w[6]))) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_101(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((((h_m_regs.w[3]) + (h_m_regs.w[7]))) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_102(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((((h_m_regs.w[5]) + (h_m_regs.w[6]))) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_103(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((((h_m_regs.w[5]) + (h_m_regs.w[7]))) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_104(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[6]) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_105(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[7]) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_106(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[5]) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_107(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_EO = ((((h_m_regs.w[3]) + (((method_fetch(runtime)) << 24 >> 24)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_200(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((((h_m_regs.w[3]) + (h_m_regs.w[6]))) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_201(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((((h_m_regs.w[3]) + (h_m_regs.w[7]))) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_202(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((((h_m_regs.w[5]) + (h_m_regs.w[6]))) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_203(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((((h_m_regs.w[5]) + (h_m_regs.w[7]))) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_204(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((h_m_regs.w[6]) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_205(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((h_m_regs.w[7]) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_206(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((h_m_regs.w[5]) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_EA_207(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_E16 = ((method_fetch(runtime)) & 0xffff);
        members.m_E16 = ((((members.m_E16) + (((method_fetch(runtime)) << (8))))) & 0xffff);
        members.m_EO = ((((h_m_regs.w[3]) + ((((members.m_E16 ?? 0)) << 16 >> 16)))) & 0xffff);
        members.m_EA = ((((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + ((members.m_EO ?? 0)))) >>> 0);
        return (((members.m_EA ?? 0)) >>> 0);
    }
    function method_nec_interrupt(runtime, int_num, source) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let dest_seg = ((0) >>> 0);
        let dest_off = ((0) >>> 0);
        members.m_rep_params = ((0) >>> 0);
        method_i_pushf(runtime);
        members.m_TF = (((members.m_IF = ((0) & 0xff))) & 0xff);
        members.m_MF = ((1) & 0xff);
        if ((((source) === (1)) ? 1 : 0)) {
            int_num = (__L0 ? __L0(0, ((((h_m_sregs[1]) << (4))) + ((members.m_ip ?? 0)))) : runtime.macro("standard_irq_callback", 0, ((((h_m_sregs[1]) << (4))) + ((members.m_ip ?? 0)))));
        }
        /* debugger_exception_hook: no effect */
        dest_off = (((__deref_nec_interrupt(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((int_num) * (4)))) : (((int_num) * (4))))) ?? 0)) >>> 0);
        dest_seg = (((__deref_nec_interrupt(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((int_num) * (4))) + (2)))) : (((((int_num) * (4))) + (2))))) ?? 0)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_nec_interrupt(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[1]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_nec_interrupt(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (members.m_ip ?? 0)) ?? 0);
        members.m_prev_ip = (((members.m_ip = ((((dest_off) & 0xffff)) & 0xffff))) & 0xffff);
        h_m_sregs[1] = ((dest_seg) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
    }
    function __deref_nec_interrupt(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pushf(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & 0xffff);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pushf(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), tmp) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pushf(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_nec_brk(runtime, int_num) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (1) {
            members.m_em = ((0) & 0xff);
            members.m_MF = ((0) & 0xff);
            method_i_pushf(runtime);
            h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
            (__deref_nec_brk(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[1]) ?? 0);
            h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
            (__deref_nec_brk(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (members.m_ip ?? 0)) ?? 0);
        }
        members.m_prev_ip = (((members.m_ip = (((__deref_nec_brk(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((int_num) * (4)))) : (((int_num) * (4))))) ?? 0)) & 0xffff))) & 0xffff);
        h_m_sregs[1] = (__deref_nec_brk(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((int_num) * (4))) + (2)))) : (((((int_num) * (4))) + (2))))) ?? 0);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
    }
    function __deref_nec_brk(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_start_rep(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        let next = ((method_fetchop(runtime)) & 0xff);
        switch (next) {
            case 38:
                {
                    members.m_seg_prefix = ((1) & 0xff);
                    members.m_prefix_base = ((((h_m_sregs[0]) << (4))) >>> 0);
                    next = ((method_fetchop(runtime)) & 0xff);
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 46:
                {
                    members.m_seg_prefix = ((1) & 0xff);
                    members.m_prefix_base = ((((h_m_sregs[1]) << (4))) >>> 0);
                    next = ((method_fetchop(runtime)) & 0xff);
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 54:
                {
                    members.m_seg_prefix = ((1) & 0xff);
                    members.m_prefix_base = ((((h_m_sregs[2]) << (4))) >>> 0);
                    next = ((method_fetchop(runtime)) & 0xff);
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 62:
                {
                    members.m_seg_prefix = ((1) & 0xff);
                    members.m_prefix_base = ((((h_m_sregs[3]) << (4))) >>> 0);
                    next = ((method_fetchop(runtime)) & 0xff);
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
        }
        return ((next) & 0xff);
    }
    function method_fetchop(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_dr8"];
        let __t0, __t1;
        const h_m_sregs = members.m_sregs ?? 0;
        method_prefetch(runtime);
        return (((typeof (__t1 = members.m_dr8) === 'function' ? __t1(((((h_m_sregs[1]) << (4))) + ((__t0 = (members.m_ip ?? 0), members.m_ip = ((((members.m_ip) + (1))) & 0xffff), __t0)))) : ((__L0 ?? globalThis.mamekitMissingCall?.("m_dr8")) ? __L0(((((h_m_sregs[1]) << (4))) + ((__t0 = (members.m_ip ?? 0), members.m_ip = ((((members.m_ip) + (1))) & 0xffff), __t0)))) : runtime.macro("m_dr8", ((((h_m_sregs[1]) << (4))) + ((__t0 = (members.m_ip ?? 0), members.m_ip = ((((members.m_ip) + (1))) & 0xffff), __t0))))))) & 0xff);
    }
    function method_do_repnc(runtime, next) {
        const members = runtime.members;
        next = ((next) & 0xff);
        const h_m_regs = members.m_regs ?? 0;
        let c = ((h_m_regs.w[1]) & 0xffff);
        switch (next) {
            case 108:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 109:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 110:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 111:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 164:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 165:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 166:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 167:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 170:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 171:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 172:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 173:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 174:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 175:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            default:
                {
                    0;
                    c = ((0) & 0xffff);
                    __mame_dispatch_0[((next) & 255)](runtime);
                    break;
                }
        }
        if ((((c) && (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_rep_ip = (((members.m_ip ?? 0)) & 0xffff);
            members.m_ip = (((members.m_prev_ip ?? 0)) & 0xffff);
            members.m_rep_params = ((((((((next) << (8))) | (0))) | ((((members.m_seg_prefix ?? 0)) ? (4) : (0))))) >>> 0);
        }
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_i_insb(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_insb(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), method_io_read_byte(runtime, h_m_regs.w[2])) ?? 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let cc = ((8) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_insb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_io_read_byte(runtime, a) {
        const members = runtime.members;
        return (((__deref_io_read_byte(runtime, members.m_io).read_byte?.(a) ?? 0)) & 0xff);
    }
    function __deref_io_read_byte(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_insw(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_insw(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), method_io_read_word(runtime, h_m_regs.w[2])) ?? 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ccount = ((1182216) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_insw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_io_read_word(runtime, a) {
        const members = runtime.members;
        return (((__deref_io_read_word(runtime, members.m_io).read_word_unaligned?.(a) ?? 0)) & 0xffff);
    }
    function __deref_io_read_word(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_outsb(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        method_io_write_byte(runtime, h_m_regs.w[2], (__deref_i_outsb(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0));
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let cc = ((8) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_outsb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_io_write_byte(runtime, a, v) {
        const members = runtime.members;
        v = ((v) & 0xff);
        (__deref_io_write_byte(runtime, members.m_io).write_byte?.(a, v) ?? 0);
    }
    function __deref_io_write_byte(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_outsw(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        method_io_write_word(runtime, h_m_regs.w[2], (__deref_i_outsw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0));
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ccount = ((1182216) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_outsw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_io_write_word(runtime, a, v) {
        const members = runtime.members;
        v = ((v) & 0xffff);
        (__deref_io_write_word(runtime, members.m_io).write_word_unaligned?.(a, v) ?? 0);
    }
    function __deref_io_write_word(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movsb(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = (((__deref_i_movsb(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0)) >>> 0);
        (__deref_i_movsb(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), tmp) ?? 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let ccount = ((526342) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_movsb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movsw(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = (((__deref_i_movsw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0)) >>> 0);
        (__deref_i_movsw(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), tmp) ?? 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ccount = ((1052682) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_movsw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmpsb(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_cmpsb(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) >>> 0);
        let dst = (((__deref_i_cmpsb(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0)) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let ccount = ((921102) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_cmpsb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmpsw(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_cmpsw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) >>> 0);
        let dst = (((__deref_i_cmpsw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0)) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ccount = ((921102) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_cmpsw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_stosb(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_stosb(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), h_m_regs.b[0]) ?? 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_stosb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_stosw(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_stosw(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), h_m_regs.w[0]) ?? 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ocount = ((526341) >>> 0);
            let ecount = ((525315) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[7]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_stosw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_lodsb(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = (__deref_i_lodsb(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0);
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_lodsb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_lodsw(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[0] = (__deref_i_lodsw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0);
        h_m_regs.w[6] = ((h_m_regs.w[6]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ocount = ((526341) >>> 0);
            let ecount = ((525315) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[6]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_lodsw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_scasb(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_scasb(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-2) * ((members.m_DF ?? 0)))) + (1))));
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_scasb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_scasw(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_scasw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[7] = ((h_m_regs.w[7]) + (((((-4) * ((members.m_DF ?? 0)))) + (2))));
        do {
            let ocount = ((526341) >>> 0);
            let ecount = ((525315) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[7]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_scasw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_do_repc(runtime, next) {
        const members = runtime.members;
        next = ((next) & 0xff);
        const h_m_regs = members.m_regs ?? 0;
        let c = ((h_m_regs.w[1]) & 0xffff);
        switch (next) {
            case 108:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 109:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 110:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 111:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 164:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 165:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 166:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 167:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 170:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 171:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 172:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 173:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 174:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 175:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            default:
                {
                    0;
                    c = ((0) & 0xffff);
                    __mame_dispatch_0[((next) & 255)](runtime);
                    break;
                }
        }
        if ((((c) && (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) {
            members.m_rep_ip = (((members.m_ip ?? 0)) & 0xffff);
            members.m_ip = (((members.m_prev_ip ?? 0)) & 0xffff);
            members.m_rep_params = ((((((((next) << (8))) | (1))) | ((((members.m_seg_prefix ?? 0)) ? (4) : (0))))) >>> 0);
        }
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_do_repne(runtime, next) {
        const members = runtime.members;
        next = ((next) & 0xff);
        const h_m_regs = members.m_regs ?? 0;
        let c = ((h_m_regs.w[1]) & 0xffff);
        switch (next) {
            case 108:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 109:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 110:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 111:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 164:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 165:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 166:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 167:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 170:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 171:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 172:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 173:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 174:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 175:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            default:
                {
                    0;
                    c = ((0) & 0xffff);
                    __mame_dispatch_0[((next) & 255)](runtime);
                    break;
                }
        }
        if ((((c) && ((((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) && ((((((next) & (134))) === (134)) ? 1 : 0))) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_rep_ip = (((members.m_ip ?? 0)) & 0xffff);
            members.m_ip = (((members.m_prev_ip ?? 0)) & 0xffff);
            members.m_rep_params = ((((((((next) << (8))) | (2))) | ((((members.m_seg_prefix ?? 0)) ? (4) : (0))))) >>> 0);
        }
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_do_repe(runtime, next) {
        const members = runtime.members;
        next = ((next) & 0xff);
        const h_m_regs = members.m_regs ?? 0;
        let c = ((h_m_regs.w[1]) & 0xffff);
        switch (next) {
            case 108:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 109:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_insw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 110:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 111:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_outsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 164:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 165:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_movsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 166:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 167:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_cmpsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 170:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 171:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_stosw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 172:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 173:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_lodsw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while (((((((c) > (0)) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 174:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasb(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            case 175:
                {
                    do {
                        let cc = ((2) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    if (c) {
                        do {
                            method_i_scasw(runtime);
                            c = ((((c) - (1))) & 0xffff);
                        } while ((((((((((c) > (0)) ? 1 : 0)) && (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_icount ?? 0)) > (0)) ? 1 : 0))) ? 1 : 0));
                    }
                    h_m_regs.w[1] = c;
                    break;
                }
            default:
                {
                    0;
                    c = ((0) & 0xffff);
                    __mame_dispatch_0[((next) & 255)](runtime);
                    break;
                }
        }
        if ((((c) && ((((((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1)) && ((((((next) & (134))) === (134)) ? 1 : 0))) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_rep_ip = (((members.m_ip ?? 0)) & 0xffff);
            members.m_ip = (((members.m_prev_ip ?? 0)) & 0xffff);
            members.m_rep_params = ((((((((next) << (8))) | (3))) | ((((members.m_seg_prefix ?? 0)) ? (4) : (0))))) >>> 0);
        }
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_i_add_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_add_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_add_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_add_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_add_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_add_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_add_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_add_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_add_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_add_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_add_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_add_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_add_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_add_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_add_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_add_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_push_es(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_es(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[0]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_es(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_es(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_sregs[0] = (__deref_i_pop_es(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_es(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_or_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_or_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_or_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_or_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_or_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_or_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_or_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_or_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_or_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_or_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_or_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_or_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_or_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_or_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_or_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_or_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_push_cs(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_cs(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[1]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_cs(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pre_nec(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let ModRM = ((0) >>> 0);
        let tmp = ((0) >>> 0);
        let tmp2 = ((0) >>> 0);
        switch (method_fetch(runtime)) {
            case 16:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((197380) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (7))) >>> 0);
                    members.m_ZeroVal = ((((((tmp) & (((1) << (tmp2))))) ? (1) : (0))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                    break;
                }
            case 17:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((197380) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (15))) >>> 0);
                    members.m_ZeroVal = ((((((tmp) & (((1) << (tmp2))))) ? (1) : (0))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                    break;
                }
            case 18:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((328964) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (7))) >>> 0);
                    tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 19:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((328964) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (15))) >>> 0);
                    tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 20:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((263172) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (7))) >>> 0);
                    tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 21:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((263172) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (15))) >>> 0);
                    tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 22:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((263172) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (7))) >>> 0);
                    if (((tmp) & (((1) << (tmp2))))) {
                        tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    }
                    else {
                        tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    }
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 23:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((263172) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((h_m_regs.b[2]) & (15))) >>> 0);
                    if (((tmp) & (((1) << (tmp2))))) {
                        tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    }
                    else {
                        tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    }
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 24:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((263172) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (7))) >>> 0);
                    members.m_ZeroVal = ((((((tmp) & (((1) << (tmp2))))) ? (1) : (0))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                    break;
                }
            case 25:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((263172) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (15))) >>> 0);
                    members.m_ZeroVal = ((((((tmp) & (((1) << (tmp2))))) ? (1) : (0))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                    break;
                }
            case 26:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((394756) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (7))) >>> 0);
                    tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 27:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((394756) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (15))) >>> 0);
                    tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 28:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((328964) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (7))) >>> 0);
                    tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 29:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((328964) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (15))) >>> 0);
                    tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 30:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((328964) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (7))) >>> 0);
                    if (((tmp) & (((1) << (tmp2))))) {
                        tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    }
                    else {
                        tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    }
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 31:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        tmp = ((h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) >>> 0);
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0)) >>> 0);
                    }
                    do {
                        let ccount = ((328964) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    tmp2 = ((((method_fetch(runtime)) & (15))) >>> 0);
                    if (((tmp) & (((1) << (tmp2))))) {
                        tmp = ((((tmp) & ((~((1) << (tmp2)))))) >>> 0);
                    }
                    else {
                        tmp = ((((tmp) | (((1) << (tmp2))))) >>> 0);
                    }
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    break;
                }
            case 32:
                {
                    let i = ((0) | 0);
                    let v1 = ((0) | 0);
                    let v2 = ((0) | 0);
                    let result = ((0) | 0);
                    let count = ((runtime.divide(((h_m_regs.b[2]) + (1)), 2)) | 0);
                    let di = h_m_regs.w[7];
                    let si = h_m_regs.w[6];
                    if ((members.m_seg_prefix ?? 0)) {
                        0;
                    }
                    members.m_ZeroVal = (((members.m_CarryVal = ((0) >>> 0))) >>> 0);
                    for (i = ((0) | 0); (((i) < (count)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        do {
                            let cc = (((__mame_table_2[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (si)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (si))))) ?? 0)) >>> 0);
                        tmp2 = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di)))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di))))) ?? 0)) >>> 0);
                        v1 = ((((((((tmp) >>> (4))) * (10))) + (((tmp) & (15))))) | 0);
                        v2 = ((((((((tmp2) >>> (4))) * (10))) + (((tmp2) & (15))))) | 0);
                        result = ((((((v1) + (v2))) + ((members.m_CarryVal ?? 0)))) | 0);
                        members.m_CarryVal = (((((((result) > (99)) ? 1 : 0)) ? (1) : (0))) >>> 0);
                        result = ((((result) % (100))) | 0);
                        v1 = ((((((Math.trunc((result) / (10))) << (4))) | (((result) % (10))))) | 0);
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di)))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di)))), v1) ?? 0);
                        if (v1) {
                            members.m_ZeroVal = ((1) >>> 0);
                        }
                        si = ((si) + (1));
                        di = ((di) + (1));
                    }
                    do {
                        let ccount = ((460546) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 34:
                {
                    let count__1 = ((runtime.divide(((h_m_regs.b[2]) + (1)), 2)) | 0);
                    let i__1 = ((0) | 0);
                    let v1__1 = ((0) | 0);
                    let v2__1 = ((0) | 0);
                    let result__1 = ((0) | 0);
                    let di__1 = h_m_regs.w[7];
                    let si__1 = h_m_regs.w[6];
                    if ((members.m_seg_prefix ?? 0)) {
                        0;
                    }
                    members.m_ZeroVal = (((members.m_CarryVal = ((0) >>> 0))) >>> 0);
                    for (i__1 = ((0) | 0); (((i__1) < (count__1)) ? 1 : 0); i__1 = ((((i__1) + (1))) | 0)) {
                        do {
                            let cc = (((__mame_table_2[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di__1)))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di__1))))) ?? 0)) >>> 0);
                        tmp2 = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (si__1)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (si__1))))) ?? 0)) >>> 0);
                        v1__1 = ((((((((tmp) >>> (4))) * (10))) + (((tmp) & (15))))) | 0);
                        v2__1 = ((((((((tmp2) >>> (4))) * (10))) + (((tmp2) & (15))))) | 0);
                        if ((((v1__1) < (((v2__1) + ((members.m_CarryVal ?? 0))))) ? 1 : 0)) {
                            v1__1 = ((((v1__1) + (100))) | 0);
                            result__1 = ((((v1__1) - (((v2__1) + ((members.m_CarryVal ?? 0)))))) | 0);
                            members.m_CarryVal = ((1) >>> 0);
                        }
                        else {
                            result__1 = ((((v1__1) - (((v2__1) + ((members.m_CarryVal ?? 0)))))) | 0);
                            members.m_CarryVal = ((0) >>> 0);
                        }
                        v1__1 = ((((((Math.trunc((result__1) / (10))) << (4))) | (((result__1) % (10))))) | 0);
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di__1)))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di__1)))), v1__1) ?? 0);
                        if (v1__1) {
                            members.m_ZeroVal = ((1) >>> 0);
                        }
                        si__1 = ((si__1) + (1));
                        di__1 = ((di__1) + (1));
                    }
                    do {
                        let ccount = ((460546) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 38:
                {
                    let count__2 = ((runtime.divide(((h_m_regs.b[2]) + (1)), 2)) | 0);
                    let i__2 = ((0) | 0);
                    let v1__2 = ((0) | 0);
                    let v2__2 = ((0) | 0);
                    let result__2 = ((0) | 0);
                    let di__2 = h_m_regs.w[7];
                    let si__2 = h_m_regs.w[6];
                    if ((members.m_seg_prefix ?? 0)) {
                        0;
                    }
                    members.m_ZeroVal = (((members.m_CarryVal = ((0) >>> 0))) >>> 0);
                    for (i__2 = ((0) | 0); (((i__2) < (count__2)) ? 1 : 0); i__2 = ((((i__2) + (1))) | 0)) {
                        do {
                            let cc = (((__mame_table_3[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        tmp = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di__2)))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (di__2))))) ?? 0)) >>> 0);
                        tmp2 = (((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (si__2)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (si__2))))) ?? 0)) >>> 0);
                        v1__2 = ((((((((tmp) >>> (4))) * (10))) + (((tmp) & (15))))) | 0);
                        v2__2 = ((((((((tmp2) >>> (4))) * (10))) + (((tmp2) & (15))))) | 0);
                        if ((((v1__2) < (((v2__2) + ((members.m_CarryVal ?? 0))))) ? 1 : 0)) {
                            v1__2 = ((((v1__2) + (100))) | 0);
                            result__2 = ((((v1__2) - (((v2__2) + ((members.m_CarryVal ?? 0)))))) | 0);
                            members.m_CarryVal = ((1) >>> 0);
                        }
                        else {
                            result__2 = ((((v1__2) - (((v2__2) + ((members.m_CarryVal ?? 0)))))) | 0);
                            members.m_CarryVal = ((0) >>> 0);
                        }
                        v1__2 = ((((((Math.trunc((result__2) / (10))) << (4))) | (((result__2) % (10))))) | 0);
                        if (v1__2) {
                            members.m_ZeroVal = ((1) >>> 0);
                        }
                        si__2 = ((si__2) + (1));
                        di__2 = ((di__2) + (1));
                    }
                    do {
                        let ccount = ((460546) >>> 0);
                        do {
                            let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 40:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
                    tmp = ((((tmp) << (4))) >>> 0);
                    tmp = ((((tmp) | (((h_m_regs.b[0]) & (15))))) >>> 0);
                    h_m_regs.b[0] = ((((h_m_regs.b[0]) & (240))) | (((((tmp) >>> (8))) & (15))));
                    tmp = ((((tmp) & (255))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    do {
                        let ccount = ((855305) >>> 0);
                        let mcount = ((1842191) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 42:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
                    tmp2 = ((((((h_m_regs.b[0]) & (15))) << (4))) >>> 0);
                    h_m_regs.b[0] = ((((h_m_regs.b[0]) & (240))) | (((tmp) & (15))));
                    tmp = ((((tmp2) | (((tmp) >>> (4))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = tmp;
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
                    }
                    do {
                        let ccount = ((1118477) >>> 0);
                        let mcount = ((2105363) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 49:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    tmp = (((((((((((192) | (((ModRM) & (7))))) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[((192) | (((ModRM) & (7))))]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((((192) | (((ModRM) & (7))))) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((((192) | (((ModRM) & (7))))) % 192) + 192) % 192)](runtime)))) ?? 0)))) & (15))) >>> 0);
                    tmp2 = (((((((((((((192) | (((((ModRM) >>> (3))) & (7))))) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[((192) | (((((ModRM) >>> (3))) & (7))))]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((((192) | (((((ModRM) >>> (3))) & (7))))) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((((192) | (((((ModRM) >>> (3))) & (7))))) % 192) + 192) % 192)](runtime)))) ?? 0)))) & (15))) + (1))) >>> 0);
                    (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), (((((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) & ((~((((((1) << (tmp2))) - (1))) << (tmp)))))) | (((((h_m_regs.w[0]) & (((((1) << (tmp2))) - (1))))) << (tmp))))) ?? 0);
                    if ((((((tmp) + (tmp2))) > (15)) ? 1 : 0)) {
                        h_m_regs.w[7] = ((h_m_regs.w[7]) + (2));
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), (((((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) & ((~((((1) << (((tmp2) - (((16) - (tmp))))))) - (1)))))) | (((((h_m_regs.w[0]) >>> (((16) - (tmp))))) & (((((1) << (((tmp2) - (((16) - (tmp))))))) - (1))))))) ?? 0);
                    }
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((((tmp) + (tmp2))) & (15));
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))), ((((tmp) + (tmp2))) & (15))) ?? 0);
                    }
                    if (((h_m_regs.w[7]) & (1))) {
                        do {
                            let ccount = ((7434573) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    else {
                        do {
                            let ccount = ((7435589) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    break;
                }
            case 51:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    tmp = (((((((((((192) | (((ModRM) & (7))))) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[((192) | (((ModRM) & (7))))]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((((192) | (((ModRM) & (7))))) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((((192) | (((ModRM) & (7))))) % 192) + 192) % 192)](runtime)))) ?? 0)))) & (15))) >>> 0);
                    tmp2 = (((((((((((((192) | (((((ModRM) >>> (3))) & (7))))) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[((192) | (((((ModRM) >>> (3))) & (7))))]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((((192) | (((((ModRM) >>> (3))) & (7))))) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((((192) | (((((ModRM) >>> (3))) & (7))))) % 192) + 192) % 192)](runtime)))) ?? 0)))) & (15))) + (1))) >>> 0);
                    h_m_regs.w[0] = __shr_i_pre_nec(runtime, (__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0), tmp);
                    if ((((((tmp) + (tmp2))) > (15)) ? 1 : 0)) {
                        h_m_regs.w[6] = ((h_m_regs.w[6]) + (2));
                        h_m_regs.w[0] = ((h_m_regs.w[0]) | ((((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0)) << (((16) - (tmp))))));
                    }
                    h_m_regs.w[0] = ((h_m_regs.w[0]) & (((((1) << (tmp2))) - (1))));
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((((tmp) + (tmp2))) & (15));
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))), ((((tmp) + (tmp2))) & (15))) ?? 0);
                    }
                    if (((h_m_regs.w[6]) & (1))) {
                        do {
                            let ccount = ((3881791) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    else {
                        do {
                            let ccount = ((3880766) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    break;
                }
            case 57:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    tmp = (((((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) & (15))) >>> 0);
                    tmp2 = ((((((method_fetch(runtime)) & (15))) + (1))) >>> 0);
                    (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), (((((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) & ((~((((((1) << (tmp2))) - (1))) << (tmp)))))) | (((((h_m_regs.w[0]) & (((((1) << (tmp2))) - (1))))) << (tmp))))) ?? 0);
                    if ((((((tmp) + (tmp2))) > (15)) ? 1 : 0)) {
                        h_m_regs.w[7] = ((h_m_regs.w[7]) + (2));
                        (__deref_i_pre_nec(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))), (((((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7])))) : (((((((((members.m_seg_prefix ?? 0)) && (0)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[0]) << (4))))) + (h_m_regs.w[7]))))) ?? 0)) & ((~((((1) << (((tmp2) - (((16) - (tmp))))))) - (1)))))) | (((((h_m_regs.w[0]) >>> (((16) - (tmp))))) & (((((1) << (((tmp2) - (((16) - (tmp))))))) - (1))))))) ?? 0);
                    }
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((((tmp) + (tmp2))) & (15));
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))), ((((tmp) + (tmp2))) & (15))) ?? 0);
                    }
                    if (((h_m_regs.w[7]) & (1))) {
                        do {
                            let ccount = ((6776653) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    else {
                        do {
                            let ccount = ((6772549) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    break;
                }
            case 59:
                {
                    ModRM = ((method_fetch(runtime)) >>> 0);
                    tmp = (((((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_pre_nec(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) & (15))) >>> 0);
                    tmp2 = ((((((method_fetch(runtime)) & (15))) + (1))) >>> 0);
                    h_m_regs.w[0] = __shr_i_pre_nec(runtime, (__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0), tmp);
                    if ((((((tmp) + (tmp2))) > (15)) ? 1 : 0)) {
                        h_m_regs.w[6] = ((h_m_regs.w[6]) + (2));
                        h_m_regs.w[0] = ((h_m_regs.w[0]) | ((((__deref_i_pre_nec(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[6]))))) ?? 0)) << (((16) - (tmp))))));
                    }
                    h_m_regs.w[0] = ((h_m_regs.w[0]) & (((((1) << (tmp2))) - (1))));
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((((tmp) + (tmp2))) & (15));
                    }
                    else {
                        (__deref_i_pre_nec(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))), ((((tmp) + (tmp2))) & (15))) ?? 0);
                    }
                    if (((h_m_regs.w[6]) & (1))) {
                        do {
                            let ccount = ((3421247) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    else {
                        do {
                            let ccount = ((3419198) >>> 0);
                            do {
                                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while (0);
                    }
                    break;
                }
            case 224:
                {
                    if (0) {
                        method_nec_brk(runtime, method_fetch(runtime));
                        members.m_xa = ((1) ? 1 : 0);
                    }
                    else {
                        0;
                    }
                    do {
                        let cc = ((12) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 240:
                {
                    if (0) {
                        method_nec_brk(runtime, method_fetch(runtime));
                        members.m_xa = ((0) ? 1 : 0);
                    }
                    else {
                        0;
                    }
                    do {
                        let cc = ((12) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 255:
                {
                    if (0) {
                        0;
                    }
                    else {
                        method_nec_brk(runtime, method_fetch(runtime));
                    }
                    do {
                        let cc = ((50) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            default:
                {
                    0;
                    break;
                }
        }
    }
    function __shr_i_pre_nec(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function __deref_i_pre_nec(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adc_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_adc_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_adc_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_adc_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adc_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_adc_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_adc_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_adc_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adc_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_adc_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_adc_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adc_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_adc_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_adc_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adc_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_adc_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_push_ss(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_ss(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[2]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_ss(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_ss(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_sregs[2] = (__deref_i_pop_ss(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        members.m_no_interrupt = ((1) & 0xff);
    }
    function __deref_i_pop_ss(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbb_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_sbb_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_sbb_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_sbb_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbb_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_sbb_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_sbb_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_sbb_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbb_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_sbb_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_sbb_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbb_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_sbb_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_sbb_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbb_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_sbb_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_push_ds(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_ds(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[3]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_ds(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_ds(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_sregs[3] = (__deref_i_pop_ds(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_ds(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_and_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_and_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_and_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_and_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_and_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_and_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_and_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_and_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_and_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_and_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_and_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_and_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_and_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_and_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_and_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_and_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_es(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_seg_prefix = ((1) & 0xff);
        members.m_prefix_base = ((((h_m_sregs[0]) << (4))) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        __mame_dispatch_0[((method_fetchop(runtime)) & 255)](runtime);
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_i_daa(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        if ((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) || ((((((h_m_regs.b[0]) & (15))) > (9)) ? 1 : 0))) ? 1 : 0)) {
            let tmp = ((0) & 0xffff);
            tmp = ((((h_m_regs.b[0]) + (6))) & 0xffff);
            h_m_regs.b[0] = tmp;
            members.m_AuxVal = ((1) >>> 0);
            members.m_CarryVal = ((((members.m_CarryVal) | (((tmp) & (256))))) >>> 0);
        }
        if ((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) || ((((h_m_regs.b[0]) > (159)) ? 1 : 0))) ? 1 : 0)) {
            h_m_regs.b[0] = ((h_m_regs.b[0]) + (96));
            members.m_CarryVal = ((1) >>> 0);
        }
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((h_m_regs.b[0]) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((197378) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_sub_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_sub_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_sub_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_sub_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sub_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_sub_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_sub_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_sub_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sub_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_sub_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_sub_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sub_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_sub_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_sub_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sub_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_sub_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_cs(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_seg_prefix = ((1) & 0xff);
        members.m_prefix_base = ((((h_m_sregs[1]) << (4))) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        __mame_dispatch_0[((method_fetchop(runtime)) & 255)](runtime);
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_i_das(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        if ((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) || ((((((h_m_regs.b[0]) & (15))) > (9)) ? 1 : 0))) ? 1 : 0)) {
            let tmp = ((0) & 0xffff);
            tmp = ((((h_m_regs.b[0]) + (-6))) & 0xffff);
            h_m_regs.b[0] = tmp;
            members.m_AuxVal = ((1) >>> 0);
            members.m_CarryVal = ((((members.m_CarryVal) | (((tmp) & (256))))) >>> 0);
        }
        if ((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) || ((((h_m_regs.b[0]) > (159)) ? 1 : 0))) ? 1 : 0)) {
            h_m_regs.b[0] = ((h_m_regs.b[0]) + (-96));
            members.m_CarryVal = ((1) >>> 0);
        }
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((h_m_regs.b[0]) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((197378) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_xor_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_xor_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
        }
        else {
            (__deref_i_xor_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_xor_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xor_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_xor_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
        }
        else {
            (__deref_i_xor_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
        }
        do {
            let ocount = ((1579019) >>> 0);
            let ecount = ((1576967) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_xor_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xor_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_xor_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_xor_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xor_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_xor_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_xor_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xor_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_xor_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[0] = dst;
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_ss(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_seg_prefix = ((1) & 0xff);
        members.m_prefix_base = ((((h_m_sregs[2]) << (4))) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        __mame_dispatch_0[((method_fetchop(runtime)) & 255)](runtime);
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_i_aaa(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        if ((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) || ((((((h_m_regs.b[0]) & (15))) > (9)) ? 1 : 0))) ? 1 : 0)) {
            h_m_regs.b[0] = ((h_m_regs.b[0]) + (6));
            h_m_regs.b[1] = ((h_m_regs.b[1]) + ((((((h_m_regs.b[0]) > (249)) ? 1 : 0)) ? (2) : (1))));
            members.m_AuxVal = ((1) >>> 0);
            members.m_CarryVal = ((1) >>> 0);
        }
        else {
            members.m_AuxVal = ((0) >>> 0);
            members.m_CarryVal = ((0) >>> 0);
        }
        h_m_regs.b[0] = ((h_m_regs.b[0]) & (15));
        do {
            let ccount = ((460548) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_cmp_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_cmp_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_cmp_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmp_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_cmp_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_cmp_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmp_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_cmp_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723718) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_cmp_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmp_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_cmp_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        do {
            let ocount = ((986888) >>> 0);
            let ecount = ((985862) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_cmp_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmp_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_cmp_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (65536))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (32768))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xffff)) >>> 0);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_ds(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        members.m_seg_prefix = ((1) & 0xff);
        members.m_prefix_base = ((((h_m_sregs[3]) << (4))) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        __mame_dispatch_0[((method_fetchop(runtime)) & 255)](runtime);
        members.m_seg_prefix = ((0) & 0xff);
    }
    function method_i_aas(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        if ((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) || ((((((h_m_regs.b[0]) & (15))) > (9)) ? 1 : 0))) ? 1 : 0)) {
            h_m_regs.b[0] = ((h_m_regs.b[0]) + (-6));
            h_m_regs.b[1] = ((h_m_regs.b[1]) + ((((((h_m_regs.b[0]) < (6)) ? 1 : 0)) ? (-2) : (-1))));
            members.m_AuxVal = ((1) >>> 0);
            members.m_CarryVal = ((1) >>> 0);
        }
        else {
            members.m_AuxVal = ((0) >>> 0);
            members.m_CarryVal = ((0) >>> 0);
        }
        h_m_regs.b[0] = ((h_m_regs.b[0]) & (15));
        do {
            let ccount = ((460548) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_inc_ax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[0];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[0] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_cx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[1];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[1] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_dx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[2];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[2] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_bx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[3];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[3] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_sp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[4];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[4] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_bp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[5];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[5] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_si(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[6];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[6] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inc_di(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[7];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[7] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_ax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[0];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[0] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_cx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[1];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[1] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_dx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[2];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[2] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_bx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[3];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[3] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_sp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[4];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[4] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_bp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[5];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[5] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_si(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[6];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[6] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dec_di(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.w[7];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        h_m_regs.w[7] = tmp1;
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_push_ax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_ax(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[0]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_ax(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_cx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_cx(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[1]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_cx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_dx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_dx(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[2]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_dx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_bx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_bx(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[3]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_bx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_sp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_sp(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[4]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_sp(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_bp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_bp(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[5]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_bp(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_si(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_si(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[6]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_si(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_di(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_di(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[7]) ?? 0);
        do {
            let ccount = ((788483) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_ax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[0] = (__deref_i_pop_ax(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_ax(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_cx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[1] = (__deref_i_pop_cx(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_cx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_dx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[2] = (__deref_i_pop_dx(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_dx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_bx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[3] = (__deref_i_pop_bx(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_bx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_sp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[4] = (__deref_i_pop_sp(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_sp(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_bp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[5] = (__deref_i_pop_bp(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_bp(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_si(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[6] = (__deref_i_pop_si(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_si(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pop_di(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[7] = (__deref_i_pop_di(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pop_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pusha(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = h_m_regs.w[4];
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[0]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[1]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[2]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[3]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), tmp) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[5]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[6]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_pusha(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[7]) ?? 0);
        do {
            let ccount = ((4399892) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_pusha(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_popa(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[7] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[6] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[5] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        members.nec_popa_tmp = (((__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[3] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[2] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[1] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[0] = (__deref_i_popa(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let ccount = ((4926230) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_popa(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_chkind(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let low = ((0) >>> 0);
        let high = ((0) >>> 0);
        let tmp = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        low = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_chkind(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        high = (((__deref_i_chkind(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535)))))) : ((((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535))))))) ?? 0)) >>> 0);
        tmp = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        if (((((((tmp) < (low)) ? 1 : 0)) || ((((tmp) > (high)) ? 1 : 0))) ? 1 : 0)) {
            method_nec_interrupt(runtime, 5, 0);
        }
        do {
            let cc = ((20) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        0;
    }
    function __deref_i_chkind(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_repnc(runtime) {
        const members = runtime.members;
        method_do_repnc(runtime, method_start_rep(runtime));
    }
    function method_i_repc(runtime) {
        const members = runtime.members;
        method_do_repc(runtime, method_start_rep(runtime));
    }
    function method_i_push_d16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((0) >>> 0);
        tmp = ((method_fetchword(runtime)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_d16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), tmp) ?? 0);
        do {
            let ocount = ((789509) >>> 0);
            let ecount = ((788485) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[4]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_d16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_fetchword(runtime) {
        const members = runtime.members;
        let r = ((method_fetch(runtime)) & 0xffff);
        r = ((((r) | (((method_fetch(runtime)) << (8))))) & 0xffff);
        return ((r) & 0xffff);
    }
    function method_i_imul_d16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let tmp = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_imul_d16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        tmp = ((method_fetchword(runtime)) >>> 0);
        dst = ((((((((src) << 16 >> 16)) | 0)) * (((((tmp) << 16 >> 16)) | 0)))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = ((((((((((((dst) | 0)) >> (15))) !== (0)) ? 1 : 0)) && ((((((((dst) | 0)) >> (15))) !== (-1)) ? 1 : 0))) ? 1 : 0)) >>> 0))) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = ((dst) & 0xffff);
        do {
            let ccount = ((2763276) >>> 0);
            let mcount = ((3420176) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_imul_d16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_push_d8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((((((((method_fetch(runtime)) << 24 >> 24)) << 16 >> 16)) & 0xffff)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_push_d8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), tmp) ?? 0);
        do {
            let ocount = ((723717) >>> 0);
            let ecount = ((722691) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[4]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_push_d8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_imul_d8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src2 = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        dst = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_imul_d8(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        src2 = ((((((((method_fetch(runtime)) << 24 >> 24)) << 16 >> 16)) & 0xffff)) >>> 0);
        dst = ((((((((src) << 16 >> 16)) | 0)) * (((((src2) << 16 >> 16)) | 0)))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = ((((((((((((dst) | 0)) >> (15))) !== (0)) ? 1 : 0)) && ((((((((dst) | 0)) >> (15))) !== (-1)) ? 1 : 0))) ? 1 : 0)) >>> 0))) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = ((dst) & 0xffff);
        do {
            let ccount = ((2236940) >>> 0);
            let mcount = ((2893840) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_imul_d8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jo(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jno(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jc(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jnc(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jz(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jnz(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jce(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if ((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) || (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jnce(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) || (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_js(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jns(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jp(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jnp(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) ? 0 : 1)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jl(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) !== (((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jnl(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if ((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) || ((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) === (((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jle(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if ((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) || ((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) !== (((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_jnle(runtime) {
        const members = runtime.members;
        let tmp = ((0) | 0);
        members.m_prefetch_reset = ((1) & 0xff);
        tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        if (((((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) === (((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) && (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
            do {
                let cc = (((__mame_table_4[(((runtime.divide(8, 8)) % 3) + 3) % 3] ?? 0)) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
            return;
        }
        do {
            let ccount = ((263171) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_80pre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let dst = ((0) >>> 0);
        let src = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_80pre(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        src = ((method_fetch(runtime)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            do {
                let ccount = ((263170) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            if ((((((ModRM) & (56))) === (56)) ? 1 : 0)) {
                do {
                    let ccount = ((855302) >>> 0);
                    do {
                        let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
            else {
                do {
                    let ccount = ((1184263) >>> 0);
                    do {
                        let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
        }
        switch (((ModRM) & (56))) {
            case 0:
                {
                    let res = ((((dst) + (src))) >>> 0);
                    members.m_CarryVal = ((((res) & (256))) >>> 0);
                    members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 8:
                {
                    dst = ((((dst) | (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 16:
                {
                    let res__1 = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__1) & (256))) >>> 0);
                    members.m_OverVal = ((((((((res__1) ^ (src))) & (((res__1) ^ (dst))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__1) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__1) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 24:
                {
                    let res__2 = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__2) & (256))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__2))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__2) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__2) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__2) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 32:
                {
                    dst = ((((dst) & (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 40:
                {
                    let res__3 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__3) & (256))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__3))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__3) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__3) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__3) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 48:
                {
                    dst = ((((dst) ^ (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_80pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 56:
                {
                    let res__4 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__4) & (256))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__4))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__4) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__4) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__4) & 0xff)) >>> 0);
                    break;
                }
        }
    }
    function __deref_i_80pre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_81pre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let dst = ((0) >>> 0);
        let src = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_81pre(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        src = ((method_fetch(runtime)) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            do {
                let ccount = ((263170) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            if ((((((ModRM) & (56))) === (56)) ? 1 : 0)) {
                do {
                    let ocount = ((1118472) >>> 0);
                    let ecount = ((1117446) >>> 0);
                    do {
                        let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
            else {
                do {
                    let ocount = ((1710603) >>> 0);
                    let ecount = ((1708551) >>> 0);
                    do {
                        let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
        }
        switch (((ModRM) & (56))) {
            case 0:
                {
                    let res = ((((dst) + (src))) >>> 0);
                    members.m_CarryVal = ((((res) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 8:
                {
                    dst = ((((dst) | (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 16:
                {
                    let res__1 = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__1) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((res__1) ^ (src))) & (((res__1) ^ (dst))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__1) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__1) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 24:
                {
                    let res__2 = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__2) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__2))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__2) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__2) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__2) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 32:
                {
                    dst = ((((dst) & (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 40:
                {
                    let res__3 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__3) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__3))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__3) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__3) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__3) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 48:
                {
                    dst = ((((dst) ^ (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_81pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 56:
                {
                    let res__4 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__4) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__4))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__4) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__4) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__4) & 0xffff)) >>> 0);
                    break;
                }
        }
    }
    function __deref_i_81pre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_82pre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let dst = ((0) >>> 0);
        let src = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_82pre(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        src = ((((((method_fetch(runtime)) << 24 >> 24)) & 0xff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            do {
                let ccount = ((263170) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            if ((((((ModRM) & (56))) === (56)) ? 1 : 0)) {
                do {
                    let ccount = ((855302) >>> 0);
                    do {
                        let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
            else {
                do {
                    let ccount = ((1184263) >>> 0);
                    do {
                        let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
        }
        switch (((ModRM) & (56))) {
            case 0:
                {
                    let res = ((((dst) + (src))) >>> 0);
                    members.m_CarryVal = ((((res) & (256))) >>> 0);
                    members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 8:
                {
                    dst = ((((dst) | (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 16:
                {
                    let res__1 = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__1) & (256))) >>> 0);
                    members.m_OverVal = ((((((((res__1) ^ (src))) & (((res__1) ^ (dst))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__1) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__1) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 24:
                {
                    let res__2 = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__2) & (256))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__2))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__2) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__2) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__2) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 32:
                {
                    dst = ((((dst) & (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 40:
                {
                    let res__3 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__3) & (256))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__3))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__3) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__3) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__3) & 0xff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 48:
                {
                    dst = ((((dst) ^ (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_82pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 56:
                {
                    let res__4 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__4) & (256))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__4))))) & (128))) >>> 0);
                    members.m_AuxVal = ((((((res__4) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__4) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__4) & 0xff)) >>> 0);
                    break;
                }
        }
    }
    function __deref_i_82pre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_83pre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let dst = ((0) >>> 0);
        let src = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_83pre(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        src = ((((((((method_fetch(runtime)) << 24 >> 24)) << 16 >> 16)) & 0xffff)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            do {
                let ccount = ((263170) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            if ((((((ModRM) & (56))) === (56)) ? 1 : 0)) {
                do {
                    let ocount = ((1118472) >>> 0);
                    let ecount = ((1117446) >>> 0);
                    do {
                        let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
            else {
                do {
                    let ocount = ((1710603) >>> 0);
                    let ecount = ((1708551) >>> 0);
                    do {
                        let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                } while (0);
            }
        }
        switch (((ModRM) & (56))) {
            case 0:
                {
                    let res = ((((dst) + (src))) >>> 0);
                    members.m_CarryVal = ((((res) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 8:
                {
                    dst = ((((dst) | (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 16:
                {
                    let res__1 = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__1) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((res__1) ^ (src))) & (((res__1) ^ (dst))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__1) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__1) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 24:
                {
                    let res__2 = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((res__2) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__2))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__2) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__2) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__2) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 32:
                {
                    dst = ((((dst) & (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 40:
                {
                    let res__3 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__3) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__3))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__3) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__3) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__3) & 0xffff)) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 48:
                {
                    dst = ((((dst) ^ (src))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = dst;
                    }
                    else {
                        (__deref_i_83pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), dst) ?? 0);
                    }
                    break;
                }
            case 56:
                {
                    let res__4 = ((((dst) - (src))) >>> 0);
                    members.m_CarryVal = ((((res__4) & (65536))) >>> 0);
                    members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res__4))))) & (32768))) >>> 0);
                    members.m_AuxVal = ((((((res__4) ^ (((src) ^ (dst))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res__4) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    dst = ((((res__4) & 0xffff)) >>> 0);
                    break;
                }
        }
    }
    function __deref_i_83pre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_test_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_test_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((657926) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_test_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_test_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_test_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        do {
            let ocount = ((921096) >>> 0);
            let ecount = ((920070) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_test_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xchg_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_xchg_br8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = dst;
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = src;
        }
        else {
            (__deref_i_xchg_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), src) ?? 0);
        }
        do {
            let ccount = ((197379) >>> 0);
            let mcount = ((1053192) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_xchg_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xchg_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) >>> 0);
        dst = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_xchg_wr16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = dst;
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = src;
        }
        else {
            (__deref_i_xchg_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), src) ?? 0);
        }
        do {
            let ocount = ((1579020) >>> 0);
            let ecount = ((1576968) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((3) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_xchg_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_br8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) & 0xff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = ((h_m_regs.b[h_Mod_RM.reg.b[ModRM]]) & 0xff);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = src;
        }
        else {
            (__deref_i_mov_br8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))), src) ?? 0);
        }
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((592131) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_mov_br8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_wr16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) & 0xffff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = ((h_m_regs.w[h_Mod_RM.reg.w[ModRM]]) & 0xffff);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = src;
        }
        else {
            __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
            (__deref_i_mov_wr16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), src) ?? 0);
        }
        do {
            let ocount = ((855301) >>> 0);
            let ecount = ((854275) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_mov_wr16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_r8b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) & 0xff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_mov_r8b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) & 0xff);
        h_m_regs.b[h_Mod_RM.reg.b[ModRM]] = src;
        do {
            let ccount = ((131586) >>> 0);
            let mcount = ((723717) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_mov_r8b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_r16w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) & 0xffff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_mov_r16w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) & 0xffff);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = src;
        do {
            let ocount = ((986887) >>> 0);
            let ecount = ((985861) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
    }
    function __deref_i_mov_r16w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_wsreg(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = h_m_sregs[0];
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        (__deref_i_mov_wsreg(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), h_m_sregs[0]) ?? 0);
                    }
                    do {
                        let ocount = ((921093) >>> 0);
                        let ecount = ((920067) >>> 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            do {
                                let cc = ((2) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                        else {
                            do {
                                let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                    } while (0);
                    break;
                }
            case 8:
                {
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = h_m_sregs[1];
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        (__deref_i_mov_wsreg(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), h_m_sregs[1]) ?? 0);
                    }
                    do {
                        let ocount = ((921093) >>> 0);
                        let ecount = ((920067) >>> 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            do {
                                let cc = ((2) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                        else {
                            do {
                                let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                    } while (0);
                    break;
                }
            case 16:
                {
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = h_m_sregs[2];
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        (__deref_i_mov_wsreg(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), h_m_sregs[2]) ?? 0);
                    }
                    do {
                        let ocount = ((921093) >>> 0);
                        let ecount = ((920067) >>> 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            do {
                                let cc = ((2) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                        else {
                            do {
                                let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                    } while (0);
                    break;
                }
            case 24:
                {
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = h_m_sregs[3];
                    }
                    else {
                        __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
                        (__deref_i_mov_wsreg(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), h_m_sregs[3]) ?? 0);
                    }
                    do {
                        let ocount = ((921093) >>> 0);
                        let ecount = ((920067) >>> 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            do {
                                let cc = ((2) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                        else {
                            do {
                                let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        }
                    } while (0);
                    break;
                }
            default:
                {
                    0;
                }
        }
    }
    function __deref_i_mov_wsreg(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_lea(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) & 0xffff);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            0;
        }
        else {
            __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
            h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = (members.m_EO ?? 0);
        }
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_sregw(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let src = ((0) & 0xffff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_mov_sregw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) & 0xffff);
        do {
            let ocount = ((986887) >>> 0);
            let ecount = ((985861) >>> 0);
            if ((((ModRM) >= (192)) ? 1 : 0)) {
                do {
                    let cc = ((2) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
            else {
                do {
                    let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            }
        } while (0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    h_m_sregs[0] = src;
                    break;
                }
            case 8:
                {
                    h_m_sregs[1] = src;
                    break;
                }
            case 16:
                {
                    h_m_sregs[2] = src;
                    break;
                }
            case 24:
                {
                    h_m_sregs[3] = src;
                    break;
                }
            default:
                {
                    0;
                }
        }
        members.m_no_interrupt = ((1) & 0xff);
    }
    function __deref_i_mov_sregw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_popw(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let tmp = ((0) & 0xffff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        tmp = (((__deref_i_popw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = tmp;
        }
        else {
            __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
            (__deref_i_popw(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), tmp) ?? 0);
        }
        do {
            let cc = ((21) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_popw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_nop(runtime) {
        const members = runtime.members;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axcx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[1]) & 0xffff);
        h_m_regs.w[1] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axdx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[2]) & 0xffff);
        h_m_regs.w[2] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axbx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[3]) & 0xffff);
        h_m_regs.w[3] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axsp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[4]) & 0xffff);
        h_m_regs.w[4] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axbp(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[5]) & 0xffff);
        h_m_regs.w[5] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axsi(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[6]) & 0xffff);
        h_m_regs.w[6] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_axdi(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((0) & 0xffff);
        tmp = ((h_m_regs.w[7]) & 0xffff);
        h_m_regs.w[7] = h_m_regs.w[0];
        h_m_regs.w[0] = tmp;
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cbw(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[1] = ((((h_m_regs.b[0]) & (128))) ? (255) : (0));
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cwd(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[2] = ((((h_m_regs.b[1]) & (128))) ? (65535) : (0));
        do {
            let cc = ((4) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_call_far(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((0) >>> 0);
        let tmp2 = ((0) >>> 0);
        tmp = ((method_fetchword(runtime)) >>> 0);
        tmp2 = ((method_fetchword(runtime)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_call_far(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_sregs[1]) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_call_far(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((((tmp) & 0xffff)) & 0xffff);
        h_m_sregs[1] = ((tmp2) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let ocount = ((1907981) >>> 0);
            let ecount = ((1905929) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[4]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_call_far(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_wait(runtime) {
        const members = runtime.members;
        if ((((members.m_poll_state ?? 0)) ? 0 : 1)) {
            members.m_ip = ((((members.m_ip) - (1))) & 0xffff);
        }
        do {
            let cc = ((5) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_popf(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((0) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        tmp = (((__deref_i_popf(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) >>> 0);
        members.m_CarryVal = ((((tmp) & (1))) >>> 0);
        members.m_ParityVal = ((((((tmp) & (4))) ? 0 : 1)) >>> 0);
        members.m_AuxVal = ((((tmp) & (16))) >>> 0);
        members.m_ZeroVal = ((((((tmp) & (64))) ? 0 : 1)) >>> 0);
        members.m_SignVal = ((((((tmp) & (128))) ? (-1) : (0))) | 0);
        members.m_TF = (((((((tmp) & (256))) === (256)) ? 1 : 0)) & 0xff);
        members.m_IF = (((((((tmp) & (512))) === (512)) ? 1 : 0)) & 0xff);
        members.m_DF = (((((((tmp) & (1024))) === (1024)) ? 1 : 0)) & 0xff);
        members.m_OverVal = ((((tmp) & (2048))) >>> 0);
        members.m_MF = ((((((((((tmp) & (32768))) === (32768)) ? 1 : 0)) || ((members.m_em ?? 0))) ? 1 : 0)) & 0xff);
        do {
            let ccount = ((788485) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        if ((members.m_TF ?? 0)) {
            method_nec_trap(runtime);
        }
    }
    function __deref_i_popf(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_nec_trap(runtime) {
        const members = runtime.members;
        __mame_dispatch_0[((method_fetchop(runtime)) & 255)](runtime);
        method_nec_interrupt(runtime, 1, 0);
    }
    function method_i_sahf(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((h_m_regs.b[1]) & (213))))) >>> 0);
        members.m_CarryVal = ((((tmp) & (1))) >>> 0);
        members.m_ParityVal = ((((((tmp) & (4))) ? 0 : 1)) >>> 0);
        members.m_AuxVal = ((((tmp) & (16))) >>> 0);
        members.m_ZeroVal = ((((((tmp) & (64))) ? 0 : 1)) >>> 0);
        members.m_SignVal = ((((((tmp) & (128))) ? (-1) : (0))) | 0);
        members.m_TF = (((((((tmp) & (256))) === (256)) ? 1 : 0)) & 0xff);
        members.m_IF = (((((((tmp) & (512))) === (512)) ? 1 : 0)) & 0xff);
        members.m_DF = (((((((tmp) & (1024))) === (1024)) ? 1 : 0)) & 0xff);
        members.m_OverVal = ((((tmp) & (2048))) >>> 0);
        members.m_MF = ((((((((((tmp) & (32768))) === (32768)) ? 1 : 0)) || ((members.m_em ?? 0))) ? 1 : 0)) & 0xff);
        do {
            let ccount = ((197378) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_lahf(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[1] = ((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (255));
        do {
            let ccount = ((197378) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_aldisp(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let addr = ((0) >>> 0);
        addr = ((method_fetchword(runtime)) >>> 0);
        h_m_regs.b[0] = (__deref_i_mov_aldisp(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr))))) ?? 0);
        do {
            let ccount = ((657925) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_mov_aldisp(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_axdisp(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let addr = ((0) >>> 0);
        addr = ((method_fetchword(runtime)) >>> 0);
        h_m_regs.w[0] = (__deref_i_mov_axdisp(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr))))) ?? 0);
        do {
            let ocount = ((921095) >>> 0);
            let ecount = ((920069) >>> 0);
            do {
                let cc = ((((((addr) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_mov_axdisp(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_dispal(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let addr = ((0) >>> 0);
        addr = ((method_fetchword(runtime)) >>> 0);
        (__deref_i_mov_dispal(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr)))), h_m_regs.b[0]) ?? 0);
        do {
            let ccount = ((592131) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_mov_dispal(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_dispax(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let addr = ((0) >>> 0);
        addr = ((method_fetchword(runtime)) >>> 0);
        (__deref_i_mov_dispax(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (addr)))), h_m_regs.w[0]) ?? 0);
        do {
            let ocount = ((855301) >>> 0);
            let ecount = ((854275) >>> 0);
            do {
                let cc = ((((((addr) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_mov_dispax(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_test_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_test_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.w[0]) >>> 0);
        src = ((((src) + (((method_fetch(runtime)) << (8))))) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_ald8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_cld8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_dld8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_bld8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_ahd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[1] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_chd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_dhd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_bhd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_axd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = method_fetch(runtime);
        h_m_regs.b[1] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_cxd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = method_fetch(runtime);
        h_m_regs.b[3] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_dxd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = method_fetch(runtime);
        h_m_regs.b[5] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_bxd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = method_fetch(runtime);
        h_m_regs.b[7] = method_fetch(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_spd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[4] = method_fetchword(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_bpd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[5] = method_fetchword(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_sid16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[6] = method_fetchword(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_mov_did16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[7] = method_fetchword(runtime);
        do {
            let ccount = ((263170) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_rotshft_bd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        let c = ((0) & 0xff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_rotshft_bd8(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        dst = ((src) >>> 0);
        c = ((method_fetch(runtime)) & 0xff);
        do {
            let ccount = ((460546) >>> 0);
            let mcount = ((1250054) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        if (c) {
            switch (((ModRM) & (56))) {
                case 0:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (128))) >>> 0);
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 8:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (7))))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 16:
                    {
                        do {
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            members.m_CarryVal = ((((dst) & (256))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 24:
                    {
                        do {
                            dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (8))) + (dst))) >>> 0);
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((dst) >>> (1))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 32:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) << (c))) >>> 0);
                        members.m_CarryVal = ((((dst) & (256))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 40:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) >>> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((dst) >>> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 48:
                    {
                        0;
                        break;
                    }
                case 56:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((((dst) << 24 >> 24)) >> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((((((dst) & 0xff)) << 24 >> 24)) >> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
            }
        }
    }
    function __deref_i_rotshft_bd8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rotshft_wd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        let c = ((0) & 0xff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_rotshft_wd8(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        dst = ((src) >>> 0);
        c = ((method_fetch(runtime)) & 0xff);
        do {
            let ccount = ((460546) >>> 0);
            let mcount = ((1774342) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        if (c) {
            switch (((ModRM) & (56))) {
                case 0:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (32768))) >>> 0);
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 8:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (15))))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 16:
                    {
                        do {
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            members.m_CarryVal = ((((dst) & (65536))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 24:
                    {
                        do {
                            dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (16))) + (dst))) >>> 0);
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((dst) >>> (1))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 32:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) << (c))) >>> 0);
                        members.m_CarryVal = ((((dst) & (65536))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 40:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) >>> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((dst) >>> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 48:
                    {
                        0;
                        break;
                    }
                case 56:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((((dst) << 16 >> 16)) >> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((((((dst) & 0xffff)) << 16 >> 16)) >> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wd8(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
            }
        }
    }
    function __deref_i_rotshft_wd8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_ret_d16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let count = ((method_fetch(runtime)) >>> 0);
        count = ((((count) + (((method_fetch(runtime)) << (8))))) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        members.m_ip = (((__deref_i_ret_d16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (count));
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let ccount = ((1579018) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_ret_d16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_ret(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        members.m_ip = (((__deref_i_ret(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let ccount = ((1250058) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_ret(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_les_dw(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_les_dw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) & 0xffff);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = tmp;
        h_m_sregs[0] = (__deref_i_les_dw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535)))))) : ((((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535))))))) ?? 0);
        do {
            let ocount = ((1710606) >>> 0);
            let ecount = ((1708554) >>> 0);
            do {
                let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_les_dw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_lds_dw(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_lds_dw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) & 0xffff);
        h_m_regs.w[h_Mod_RM.reg.w[ModRM]] = tmp;
        h_m_sregs[3] = (__deref_i_lds_dw(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535)))))) : ((((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535))))))) ?? 0);
        do {
            let ocount = ((1710606) >>> 0);
            let ecount = ((1708554) >>> 0);
            do {
                let cc = (((((((members.m_EA ?? 0)) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_lds_dw(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_bd8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = method_fetch(runtime);
        }
        else {
            __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
            (__deref_i_mov_bd8(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), method_fetch(runtime)) ?? 0);
        }
        do {
            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (4) : (11))) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_mov_bd8(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mov_wd16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        let val = ((0) & 0xffff);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = method_fetchword(runtime);
        }
        else {
            __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime);
            val = ((method_fetchword(runtime)) & 0xffff);
            (__deref_i_mov_wd16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), val) ?? 0);
        }
        do {
            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (4) : (15))) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_mov_wd16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_enter(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let nb = ((method_fetch(runtime)) >>> 0);
        let i = ((0) >>> 0);
        let level = ((0) >>> 0);
        do {
            let cc = ((23) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        nb = ((((nb) + (((method_fetch(runtime)) << (8))))) >>> 0);
        level = ((method_fetch(runtime)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_enter(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[5]) ?? 0);
        h_m_regs.w[5] = h_m_regs.w[4];
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (nb));
        for (i = ((1) >>> 0); (((i) < (level)) ? 1 : 0); i = ((((i) + (1))) >>> 0)) {
            h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
            (__deref_i_enter(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (__deref_i_enter(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + (((h_m_regs.w[5]) - (((i) * (2)))))))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[2]) << (4))))) + (((h_m_regs.w[5]) - (((i) * (2))))))))) ?? 0)) ?? 0);
            do {
                let cc = ((16) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        }
        if (level) {
            h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
            (__deref_i_enter(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), h_m_regs.w[5]) ?? 0);
        }
    }
    function __deref_i_enter(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_leave(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = h_m_regs.w[5];
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_regs.w[5] = (__deref_i_leave(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            let cc = ((8) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_leave(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_retf_d16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let count = ((method_fetch(runtime)) >>> 0);
        count = ((((count) + (((method_fetch(runtime)) << (8))))) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        members.m_ip = (((__deref_i_retf_d16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_sregs[1] = (__deref_i_retf_d16(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (count));
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let ccount = ((2105360) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_retf_d16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_retf(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        members.m_ip = (((__deref_i_retf(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_sregs[1] = (__deref_i_retf(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let ccount = ((1907984) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_retf(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_int3(runtime) {
        const members = runtime.members;
        method_nec_interrupt(runtime, 3, 0);
        do {
            let ccount = ((3289624) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_int(runtime) {
        const members = runtime.members;
        method_nec_interrupt(runtime, method_fetch(runtime), 0);
        do {
            let ccount = ((3289624) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_into(runtime) {
        const members = runtime.members;
        if (((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) {
            method_nec_interrupt(runtime, 4, 0);
            do {
                let ccount = ((3421210) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            do {
                let cc = ((3) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        }
    }
    function method_i_iret(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        members.m_ip = (((__deref_i_iret(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
        h_m_sregs[1] = (__deref_i_iret(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
        method_i_popf(runtime);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let ccount = ((2565907) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_iret(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rotshft_b(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_rotshft_b(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0)) >>> 0);
        dst = ((src) >>> 0);
        do {
            let ccount = ((394754) >>> 0);
            let mcount = ((1052679) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    members.m_CarryVal = ((((dst) & (128))) >>> 0);
                    dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (128))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (7))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (128))) >>> 0);
                    break;
                }
            case 16:
                {
                    dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((dst) & (256))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (128))) >>> 0);
                    break;
                }
            case 24:
                {
                    dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (8))) + (dst))) >>> 0);
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((dst) >>> (1))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (128))) >>> 0);
                    break;
                }
            case 32:
                {
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    dst = ((((dst) << (1))) >>> 0);
                    members.m_CarryVal = ((((dst) & (256))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (128))) >>> 0);
                    break;
                }
            case 40:
                {
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    dst = ((((dst) >>> (0))) >>> 0);
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((dst) >>> (1))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (128))) >>> 0);
                    break;
                }
            case 48:
                {
                    0;
                    break;
                }
            case 56:
                {
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    dst = ((((((dst) << 24 >> 24)) >> (0))) >>> 0);
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((((((dst) & 0xff)) << 24 >> 24)) >> (1))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                    }
                    else {
                        (__deref_i_rotshft_b(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                    }
                    members.m_OverVal = ((0) >>> 0);
                    break;
                }
        }
    }
    function __deref_i_rotshft_b(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rotshft_w(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_rotshft_w(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0)) >>> 0);
        dst = ((src) >>> 0);
        do {
            let ccount = ((394754) >>> 0);
            let mcount = ((1576967) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    members.m_CarryVal = ((((dst) & (32768))) >>> 0);
                    dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (32768))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (15))))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (32768))) >>> 0);
                    break;
                }
            case 16:
                {
                    dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                    members.m_CarryVal = ((((dst) & (65536))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (32768))) >>> 0);
                    break;
                }
            case 24:
                {
                    dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (16))) + (dst))) >>> 0);
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((dst) >>> (1))) >>> 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (32768))) >>> 0);
                    break;
                }
            case 32:
                {
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    dst = ((((dst) << (1))) >>> 0);
                    members.m_CarryVal = ((((dst) & (65536))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (32768))) >>> 0);
                    break;
                }
            case 40:
                {
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    dst = ((((dst) >>> (0))) >>> 0);
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((dst) >>> (1))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((((((src) ^ (dst))) & (32768))) >>> 0);
                    break;
                }
            case 48:
                {
                    0;
                    break;
                }
            case 56:
                {
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    dst = ((((((dst) << 16 >> 16)) >> (0))) >>> 0);
                    members.m_CarryVal = ((((dst) & (1))) >>> 0);
                    dst = ((((((((dst) & 0xffff)) << 16 >> 16)) >> (1))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                    }
                    else {
                        (__deref_i_rotshft_w(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                    }
                    members.m_OverVal = ((0) >>> 0);
                    break;
                }
        }
    }
    function __deref_i_rotshft_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rotshft_bcl(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        let c = ((0) & 0xff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_rotshft_bcl(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0)) >>> 0);
        dst = ((src) >>> 0);
        c = ((h_m_regs.b[2]) & 0xff);
        do {
            let ccount = ((460546) >>> 0);
            let mcount = ((1250054) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        if (c) {
            switch (((ModRM) & (56))) {
                case 0:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (128))) >>> 0);
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 8:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (7))))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 16:
                    {
                        do {
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            members.m_CarryVal = ((((dst) & (256))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 24:
                    {
                        do {
                            dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (8))) + (dst))) >>> 0);
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((dst) >>> (1))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 32:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) << (c))) >>> 0);
                        members.m_CarryVal = ((((dst) & (256))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 40:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) >>> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((dst) >>> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
                case 48:
                    {
                        0;
                        break;
                    }
                case 56:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((((dst) << 24 >> 24)) >> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((((((dst) & 0xff)) << 24 >> 24)) >> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((dst) & 0xff);
                        }
                        else {
                            (__deref_i_rotshft_bcl(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xff)) ?? 0);
                        }
                        break;
                    }
            }
        }
    }
    function __deref_i_rotshft_bcl(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rotshft_wcl(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let src = ((0) >>> 0);
        let dst = ((0) >>> 0);
        let c = ((0) & 0xff);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        src = (((((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_rotshft_wcl(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0)) >>> 0);
        dst = ((src) >>> 0);
        c = ((h_m_regs.b[2]) & 0xff);
        do {
            let ccount = ((460546) >>> 0);
            let mcount = ((1774342) >>> 0);
            do {
                let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
        if (c) {
            switch (((ModRM) & (56))) {
                case 0:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (32768))) >>> 0);
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 8:
                    {
                        do {
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (15))))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 16:
                    {
                        do {
                            dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
                            members.m_CarryVal = ((((dst) & (65536))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 24:
                    {
                        do {
                            dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (16))) + (dst))) >>> 0);
                            members.m_CarryVal = ((((dst) & (1))) >>> 0);
                            dst = ((((dst) >>> (1))) >>> 0);
                            c = ((((c) - (1))) & 0xff);
                            do {
                                let cc = ((1) | 0);
                                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                                members.m_icount = ((((members.m_icount) - (cc))) | 0);
                            } while (0);
                        } while ((((c) > (0)) ? 1 : 0));
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 32:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) << (c))) >>> 0);
                        members.m_CarryVal = ((((dst) & (65536))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 40:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((dst) >>> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((dst) >>> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
                case 48:
                    {
                        0;
                        break;
                    }
                case 56:
                    {
                        do {
                            let cc = ((c) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                        dst = ((((((dst) << 16 >> 16)) >> (((c) - (1))))) >>> 0);
                        members.m_CarryVal = ((((dst) & (1))) >>> 0);
                        dst = ((((((((dst) & 0xffff)) << 16 >> 16)) >> (1))) >>> 0);
                        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                        if ((((ModRM) >= (192)) ? 1 : 0)) {
                            h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((dst) & 0xffff);
                        }
                        else {
                            (__deref_i_rotshft_wcl(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((dst) & 0xffff)) ?? 0);
                        }
                        break;
                    }
            }
        }
    }
    function __deref_i_rotshft_wcl(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_aam(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        method_fetch(runtime);
        h_m_regs.b[1] = runtime.divide(h_m_regs.b[0], 10);
        h_m_regs.b[0] = ((h_m_regs.b[0]) % (10));
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((h_m_regs.w[0]) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((986892) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_aad(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        method_fetch(runtime);
        h_m_regs.b[0] = ((((h_m_regs.b[1]) * (10))) + (h_m_regs.b[0]));
        h_m_regs.b[1] = 0;
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((h_m_regs.b[0]) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        do {
            let ccount = ((460552) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_setalc(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = ((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? (255) : (0));
        do {
            let cc = ((3) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        0;
    }
    function method_i_trans(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let dest = ((((((h_m_regs.w[3]) + (h_m_regs.b[0]))) & (65535))) >>> 0);
        h_m_regs.b[0] = (__deref_i_trans(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (dest)))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (dest))))) ?? 0);
        do {
            let ccount = ((592133) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function __deref_i_trans(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_fpo(runtime) {
        const members = runtime.members;
        let ModRM = ((method_fetch(runtime)) >>> 0);
        if ((((ModRM) >= (192)) ? 1 : 0)) {
        }
        else {
            (__deref_i_fpo(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0);
        }
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        0;
    }
    function __deref_i_fpo(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_loopne(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let disp = ((((method_fetch(runtime)) << 24 >> 24)) << 24 >> 24);
        h_m_regs.w[1] = ((h_m_regs.w[1]) - (1));
        if ((((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1)) && (h_m_regs.w[1])) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (disp))) & 0xffff)) & 0xffff);
            do {
                let ccount = ((921094) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            do {
                let ccount = ((328963) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
    }
    function method_i_loope(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let disp = ((((method_fetch(runtime)) << 24 >> 24)) << 24 >> 24);
        h_m_regs.w[1] = ((h_m_regs.w[1]) - (1));
        if ((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) && (h_m_regs.w[1])) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (disp))) & 0xffff)) & 0xffff);
            do {
                let ccount = ((921094) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            do {
                let ccount = ((328963) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
    }
    function method_i_loop(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let disp = ((((method_fetch(runtime)) << 24 >> 24)) << 24 >> 24);
        h_m_regs.w[1] = ((h_m_regs.w[1]) - (1));
        if (h_m_regs.w[1]) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (disp))) & 0xffff)) & 0xffff);
            do {
                let ccount = ((855302) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            do {
                let ccount = ((328963) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
    }
    function method_i_jcxz(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let disp = ((((method_fetch(runtime)) << 24 >> 24)) << 24 >> 24);
        if ((((h_m_regs.w[1]) === (0)) ? 1 : 0)) {
            members.m_ip = (((((((members.m_ip ?? 0)) + (disp))) & 0xffff)) & 0xffff);
            do {
                let ccount = ((855302) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
        else {
            do {
                let ccount = ((328963) >>> 0);
                do {
                    let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                    members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                    members.m_icount = ((((members.m_icount) - (cc))) | 0);
                } while (0);
            } while (0);
        }
    }
    function method_i_inal(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let port = ((method_fetch(runtime)) & 0xff);
        h_m_regs.b[0] = method_io_read_byte(runtime, port);
        do {
            let ccount = ((592133) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_inax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let port = ((method_fetch(runtime)) & 0xff);
        h_m_regs.w[0] = method_io_read_word(runtime, port);
        do {
            let ocount = ((855303) >>> 0);
            let ecount = ((854277) >>> 0);
            do {
                let cc = ((((((port) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_outal(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let port = ((method_fetch(runtime)) & 0xff);
        method_io_write_byte(runtime, port, h_m_regs.b[0]);
        do {
            let ccount = ((526339) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_outax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let port = ((method_fetch(runtime)) & 0xff);
        method_io_write_word(runtime, port, h_m_regs.w[0]);
        do {
            let ocount = ((789509) >>> 0);
            let ecount = ((788483) >>> 0);
            do {
                let cc = ((((((port) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_call_d16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((0) >>> 0);
        tmp = ((method_fetchword(runtime)) >>> 0);
        h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
        (__deref_i_call_d16(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = (((((((members.m_ip ?? 0)) + (((tmp) << 16 >> 16)))) & 0xffff)) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((24) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_call_d16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jmp_d16(runtime) {
        const members = runtime.members;
        let tmp = ((0) >>> 0);
        tmp = ((method_fetchword(runtime)) >>> 0);
        members.m_ip = (((((((members.m_ip ?? 0)) + (((tmp) << 16 >> 16)))) & 0xffff)) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((15) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_jmp_far(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((0) >>> 0);
        let tmp1 = ((0) >>> 0);
        tmp = ((method_fetchword(runtime)) >>> 0);
        tmp1 = ((method_fetchword(runtime)) >>> 0);
        h_m_sregs[1] = ((tmp1) & 0xffff);
        members.m_ip = ((((tmp) & 0xffff)) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((27) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_jmp_d8(runtime) {
        const members = runtime.members;
        let tmp = ((((((method_fetch(runtime)) << 24 >> 24)) | 0)) | 0);
        do {
            let cc = ((12) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        members.m_ip = (((((((members.m_ip ?? 0)) + (tmp))) & 0xffff)) & 0xffff);
    }
    function method_i_inaldx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = method_io_read_byte(runtime, h_m_regs.w[2]);
        do {
            let ccount = ((526341) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_inaxdx(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[0] = method_io_read_word(runtime, h_m_regs.w[2]);
        do {
            let ocount = ((789511) >>> 0);
            let ecount = ((788485) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[2]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_outdxal(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        method_io_write_byte(runtime, h_m_regs.w[2], h_m_regs.b[0]);
        do {
            let ccount = ((526339) >>> 0);
            do {
                let cc = ((((((ccount) >>> (8))) & (127))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_outdxax(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        method_io_write_word(runtime, h_m_regs.w[2], h_m_regs.w[0]);
        do {
            let ocount = ((789509) >>> 0);
            let ecount = ((788483) >>> 0);
            do {
                let cc = ((((((h_m_regs.w[2]) & (1))) ? (((((ocount) >>> (8))) & (127))) : (((((ecount) >>> (8))) & (127))))) | 0);
                members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                members.m_icount = ((((members.m_icount) - (cc))) | 0);
            } while (0);
        } while (0);
    }
    function method_i_lock(runtime) {
        const members = runtime.members;
        0;
        members.m_no_interrupt = ((1) & 0xff);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_repne(runtime) {
        const members = runtime.members;
        method_do_repne(runtime, method_start_rep(runtime));
    }
    function method_i_repe(runtime) {
        const members = runtime.members;
        method_do_repe(runtime, method_start_rep(runtime));
    }
    function method_i_hlt(runtime) {
        const members = runtime.members;
        members.m_halted = ((1) & 0xff);
        members.m_icount = ((0) | 0);
    }
    function method_i_cmc(runtime) {
        const members = runtime.members;
        members.m_CarryVal = ((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1)) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_f6pre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_has_div_quirk = members.m_has_div_quirk ?? 0;
        let tmp = ((0) >>> 0);
        let uresult = ((0) >>> 0);
        let uresult2 = ((0) >>> 0);
        let result = ((0) | 0);
        let result2 = ((0) | 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_f6pre(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    tmp = ((((tmp) & (method_fetch(runtime)))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (4) : (11))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 8:
                {
                    0;
                    break;
                }
            case 16:
                {
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = (~tmp);
                    }
                    else {
                        (__deref_i_f6pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), (~tmp)) ?? 0);
                    }
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (2) : (16))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 24:
                {
                    members.m_CarryVal = (((((tmp) !== (0)) ? 1 : 0)) >>> 0);
                    tmp = (((((~tmp)) + (1))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((tmp) & (255));
                    }
                    else {
                        (__deref_i_f6pre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((tmp) & (255))) ?? 0);
                    }
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (2) : (16))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 32:
                {
                    uresult = ((((h_m_regs.b[0]) * (tmp))) >>> 0);
                    h_m_regs.w[0] = ((uresult) & 0xffff);
                    members.m_CarryVal = (((members.m_OverVal = (((((h_m_regs.b[1]) !== (0)) ? 1 : 0)) >>> 0))) >>> 0);
                    do {
                        let ccount = ((1973768) >>> 0);
                        let mcount = ((2368524) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 40:
                {
                    result = ((((((((h_m_regs.b[0]) << 24 >> 24)) << 16 >> 16)) * (((((tmp) << 24 >> 24)) << 16 >> 16)))) | 0);
                    h_m_regs.w[0] = ((result) & 0xffff);
                    members.m_CarryVal = (((members.m_OverVal = (((((h_m_regs.b[1]) !== (0)) ? 1 : 0)) >>> 0))) >>> 0);
                    do {
                        let ccount = ((3092232) >>> 0);
                        let mcount = ((3749132) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 48:
                {
                    if (tmp) {
                        uresult = ((h_m_regs.w[0]) >>> 0);
                        uresult2 = ((((uresult) % (tmp))) >>> 0);
                        uresult = ((((uresult) / (tmp))) >>> 0);
                        let overflow = (((((uresult) > (255)) ? 1 : 0)) ? 1 : 0);
                        if (h_m_has_div_quirk) {
                            members.m_CarryVal = (((members.m_OverVal = ((((overflow) ? 0 : 1)) >>> 0))) >>> 0);
                        }
                        if (overflow) {
                            method_nec_interrupt(runtime, 0, 0);
                        }
                        if ((((((overflow) ? 0 : 1)) || (0)) ? 1 : 0)) {
                            h_m_regs.b[0] = uresult;
                            h_m_regs.b[1] = uresult2;
                        }
                    }
                    else {
                        members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                        method_nec_interrupt(runtime, 0, 0);
                    }
                    do {
                        let ccount = ((1644811) >>> 0);
                        let mcount = ((2301711) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 56:
                {
                    if (tmp) {
                        result = ((((h_m_regs.w[0]) << 16 >> 16)) | 0);
                        result2 = ((((result) % (((((tmp) << 24 >> 24)) << 16 >> 16)))) | 0);
                        result = ((((result) / (((((tmp) << 24 >> 24)) << 16 >> 16)))) | 0);
                        let overflow = ((((((((result) > (127)) ? 1 : 0)) || ((((result) < (-127)) ? 1 : 0))) ? 1 : 0)) ? 1 : 0);
                        if (h_m_has_div_quirk) {
                            members.m_CarryVal = (((members.m_OverVal = ((((overflow) ? 0 : 1)) >>> 0))) >>> 0);
                        }
                        if (overflow) {
                            method_nec_interrupt(runtime, 0, 0);
                        }
                        if ((((((overflow) ? 0 : 1)) || (0)) ? 1 : 0)) {
                            h_m_regs.b[0] = result;
                            h_m_regs.b[1] = result2;
                        }
                    }
                    else {
                        members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                        method_nec_interrupt(runtime, 0, 0);
                    }
                    do {
                        let ccount = ((2829073) >>> 0);
                        let mcount = ((3485972) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
        }
    }
    function __deref_i_f6pre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_f7pre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_has_div_quirk = members.m_has_div_quirk ?? 0;
        let tmp = ((0) >>> 0);
        let tmp2 = ((0) >>> 0);
        let uresult = ((0) >>> 0);
        let uresult2 = ((0) >>> 0);
        let result = ((0) | 0);
        let result2 = ((0) | 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_f7pre(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    tmp2 = ((method_fetchword(runtime)) >>> 0);
                    tmp = ((((tmp) & (tmp2))) >>> 0);
                    members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (4) : (11))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 8:
                {
                    0;
                    break;
                }
            case 16:
                {
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = (~tmp);
                    }
                    else {
                        (__deref_i_f7pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), (~tmp)) ?? 0);
                    }
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (2) : (16))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 24:
                {
                    members.m_CarryVal = (((((tmp) !== (0)) ? 1 : 0)) >>> 0);
                    tmp = (((((~tmp)) + (1))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((tmp) & (65535));
                    }
                    else {
                        (__deref_i_f7pre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((tmp) & (65535))) ?? 0);
                    }
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (2) : (16))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 32:
                {
                    uresult = ((((h_m_regs.w[0]) * (tmp))) >>> 0);
                    h_m_regs.w[0] = ((uresult) & (65535));
                    h_m_regs.w[2] = ((((uresult) >>> 0)) >>> (16));
                    members.m_CarryVal = (((members.m_OverVal = (((((h_m_regs.w[2]) !== (0)) ? 1 : 0)) >>> 0))) >>> 0);
                    do {
                        let ccount = ((1973772) >>> 0);
                        let mcount = ((2368528) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 40:
                {
                    result = ((((((((h_m_regs.w[0]) << 16 >> 16)) | 0)) * (((((tmp) << 16 >> 16)) | 0)))) | 0);
                    h_m_regs.w[0] = ((result) & (65535));
                    h_m_regs.w[2] = ((result) >> (16));
                    members.m_CarryVal = (((members.m_OverVal = (((((h_m_regs.w[2]) !== (0)) ? 1 : 0)) >>> 0))) >>> 0);
                    do {
                        let ccount = ((3092236) >>> 0);
                        let mcount = ((3749136) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 48:
                {
                    if (tmp) {
                        uresult = ((((((((h_m_regs.w[2]) >>> 0)) << (16))) | (h_m_regs.w[0]))) >>> 0);
                        uresult2 = ((((uresult) % (tmp))) >>> 0);
                        uresult = ((((uresult) / (tmp))) >>> 0);
                        let overflow = (((((uresult) > (65535)) ? 1 : 0)) ? 1 : 0);
                        if (h_m_has_div_quirk) {
                            members.m_CarryVal = (((members.m_OverVal = ((((overflow) ? 0 : 1)) >>> 0))) >>> 0);
                        }
                        if (overflow) {
                            method_nec_interrupt(runtime, 0, 0);
                        }
                        if ((((((overflow) ? 0 : 1)) || (0)) ? 1 : 0)) {
                            h_m_regs.w[0] = uresult;
                            h_m_regs.w[2] = uresult2;
                        }
                    }
                    else {
                        members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                        method_nec_interrupt(runtime, 0, 0);
                    }
                    do {
                        let ccount = ((1644819) >>> 0);
                        let mcount = ((2301719) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 56:
                {
                    if (tmp) {
                        result = ((((((((h_m_regs.w[2]) >>> 0)) << (16))) + (h_m_regs.w[0]))) | 0);
                        result2 = ((((result) % (((((tmp) << 16 >> 16)) | 0)))) | 0);
                        result = ((((result) / (((((tmp) << 16 >> 16)) | 0)))) | 0);
                        let overflow = ((((((((result) > (32767)) ? 1 : 0)) || ((((result) < (-32767)) ? 1 : 0))) ? 1 : 0)) ? 1 : 0);
                        if (h_m_has_div_quirk) {
                            members.m_CarryVal = (((members.m_OverVal = ((((overflow) ? 0 : 1)) >>> 0))) >>> 0);
                        }
                        if (overflow) {
                            method_nec_interrupt(runtime, 0, 0);
                        }
                        if ((((((overflow) ? 0 : 1)) || (0)) ? 1 : 0)) {
                            h_m_regs.w[0] = result;
                            h_m_regs.w[2] = result2;
                        }
                    }
                    else {
                        members.m_CarryVal = (((members.m_OverVal = ((0) >>> 0))) >>> 0);
                        method_nec_interrupt(runtime, 0, 0);
                    }
                    do {
                        let ccount = ((2829080) >>> 0);
                        let mcount = ((3485980) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
        }
    }
    function __deref_i_f7pre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_clc(runtime) {
        const members = runtime.members;
        members.m_CarryVal = ((0) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_stc(runtime) {
        const members = runtime.members;
        members.m_CarryVal = ((1) >>> 0);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_di(runtime) {
        const members = runtime.members;
        members.m_IF = ((0) & 0xff);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_ei(runtime) {
        const members = runtime.members;
        members.m_IF = ((1) & 0xff);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cld(runtime) {
        const members = runtime.members;
        members.m_DF = ((0) & 0xff);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_std(runtime) {
        const members = runtime.members;
        members.m_DF = ((1) & 0xff);
        do {
            let cc = ((2) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_fepre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        let tmp = ((0) >>> 0);
        let tmp1 = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.b[h_Mod_RM.RM.b[ModRM]]) : ((__deref_i_fepre(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, __mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime))) : (__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime)))) ?? 0)))) >>> 0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    tmp1 = ((((tmp) + (1))) >>> 0);
                    members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
                    members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((tmp1) & 0xff);
                    }
                    else {
                        (__deref_i_fepre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((tmp1) & 0xff)) ?? 0);
                    }
                    do {
                        let ccount = ((131586) >>> 0);
                        let mcount = ((1052679) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 8:
                {
                    tmp1 = ((((tmp) - (1))) >>> 0);
                    members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
                    members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.b[h_Mod_RM.RM.b[ModRM]] = ((tmp1) & 0xff);
                    }
                    else {
                        (__deref_i_fepre(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((tmp1) & 0xff)) ?? 0);
                    }
                    do {
                        let ccount = ((131586) >>> 0);
                        let mcount = ((1052679) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            default:
                {
                    0;
                }
        }
    }
    function __deref_i_fepre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_ffpre(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((0) >>> 0);
        let tmp1 = ((0) >>> 0);
        let ModRM = ((method_fetch(runtime)) >>> 0);
        tmp = (((((((ModRM) >= (192)) ? 1 : 0)) ? (h_m_regs.w[h_Mod_RM.RM.w[ModRM]]) : ((__mame_dispatch_1[((((ModRM) % 192) + 192) % 192)](runtime), (__deref_i_ffpre(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0)))) ?? 0))))) >>> 0);
        switch (((ModRM) & (56))) {
            case 0:
                {
                    tmp1 = ((((tmp) + (1))) >>> 0);
                    members.m_OverVal = (((((tmp) === (32767)) ? 1 : 0)) >>> 0);
                    members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((tmp1) & 0xffff);
                    }
                    else {
                        (__deref_i_ffpre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((tmp1) & 0xffff)) ?? 0);
                    }
                    do {
                        let ccount = ((131586) >>> 0);
                        let mcount = ((1576967) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 8:
                {
                    tmp1 = ((((tmp) - (1))) >>> 0);
                    members.m_OverVal = (((((tmp) === (32768)) ? 1 : 0)) >>> 0);
                    members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
                    members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 16 >> 16)) >>> 0))) >>> 0))) | 0);
                    if ((((ModRM) >= (192)) ? 1 : 0)) {
                        h_m_regs.w[h_Mod_RM.RM.w[ModRM]] = ((tmp1) & 0xffff);
                    }
                    else {
                        (__deref_i_ffpre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, (members.m_EA ?? 0))) : ((members.m_EA ?? 0))), ((tmp1) & 0xffff)) ?? 0);
                    }
                    do {
                        let ccount = ((131586) >>> 0);
                        let mcount = ((1576967) >>> 0);
                        do {
                            let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (((((ccount) >>> (8))) & (127))) : (((((mcount) >>> (8))) & (127))))) | 0);
                            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                            members.m_icount = ((((members.m_icount) - (cc))) | 0);
                        } while (0);
                    } while (0);
                    break;
                }
            case 16:
                {
                    h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
                    (__deref_i_ffpre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (members.m_ip ?? 0)) ?? 0);
                    members.m_ip = ((((tmp) & 0xffff)) & 0xffff);
                    do {
                        members.m_prefetch_reset = ((1) & 0xff);
                    } while (0);
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (16) : (20))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 24:
                {
                    tmp1 = ((h_m_sregs[1]) >>> 0);
                    h_m_sregs[1] = (__deref_i_ffpre(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535)))))) : ((((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535))))))) ?? 0);
                    h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
                    (__deref_i_ffpre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), tmp1) ?? 0);
                    h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
                    (__deref_i_ffpre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), (members.m_ip ?? 0)) ?? 0);
                    members.m_ip = ((tmp) & 0xffff);
                    do {
                        members.m_prefetch_reset = ((1) & 0xff);
                    } while (0);
                    do {
                        let cc = (((((((ModRM) >= (192)) ? 1 : 0)) ? (16) : (26))) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 32:
                {
                    members.m_ip = ((tmp) & 0xffff);
                    do {
                        members.m_prefetch_reset = ((1) & 0xff);
                    } while (0);
                    do {
                        let cc = ((13) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 40:
                {
                    members.m_ip = ((tmp) & 0xffff);
                    h_m_sregs[1] = (__deref_i_ffpre(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, (((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535)))))) : ((((((members.m_EA ?? 0)) & (983040))) | ((((((members.m_EA ?? 0)) + (2))) & (65535))))))) ?? 0);
                    do {
                        members.m_prefetch_reset = ((1) & 0xff);
                    } while (0);
                    do {
                        let cc = ((15) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            case 48:
                {
                    h_m_regs.w[4] = ((h_m_regs.w[4]) - (2));
                    (__deref_i_ffpre(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))) : (((((h_m_sregs[2]) << (4))) + (h_m_regs.w[4])))), tmp) ?? 0);
                    do {
                        let cc = ((4) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            default:
                {
                    0;
                }
        }
    }
    function __deref_i_ffpre(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_invalid(runtime) {
        const members = runtime.members;
        do {
            let cc = ((10) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
        0;
    }
    function method_i_nop_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_lxib_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[1] = method_fetchword(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_staxb_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_staxb_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[1])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[1])))), h_m_regs.b[0]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_staxb_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_inxb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[1] = ((h_m_regs.w[1]) + (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inrb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[3];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[3] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcrb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[3];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[3] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvib_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rlc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((h_m_regs.b[0]) >>> 0);
        members.m_CarryVal = ((((dst) & (128))) >>> 0);
        dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dadb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((((h_m_regs.w[3]) + (h_m_regs.w[1]))) >>> 0);
        members.m_CarryVal = ((((dst) & (65536))) >>> 0);
        h_m_regs.w[3] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_ldaxb_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = (__deref_i_ldaxb_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[1])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[1]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_ldaxb_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_dcxb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[1] = ((h_m_regs.w[1]) - (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inrc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[2];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[2] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcrc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[2];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[2] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvic_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rrc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((h_m_regs.b[0]) >>> 0);
        members.m_CarryVal = ((((dst) & (1))) >>> 0);
        dst = ((((((dst) >>> (1))) + (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (7))))) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_lxid_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[2] = method_fetchword(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_staxd_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_staxd_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[2])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[2])))), h_m_regs.b[0]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_staxd_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_inxd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[2] = ((h_m_regs.w[2]) + (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inrd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[5];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[5] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcrd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[5];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[5] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvid_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_ral_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((((dst) << (1))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((dst) & (256))) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dadd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((((h_m_regs.w[3]) + (h_m_regs.w[2]))) >>> 0);
        members.m_CarryVal = ((((dst) & (65536))) >>> 0);
        h_m_regs.w[3] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_ldaxd_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = (__deref_i_ldaxd_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[2])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[2]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_ldaxd_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_dcxd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[2] = ((h_m_regs.w[2]) - (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inre_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[4];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[4] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcre_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[4];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[4] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvie_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rar_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) << (8))) + (dst))) >>> 0);
        members.m_CarryVal = ((((dst) & (1))) >>> 0);
        dst = ((((dst) >>> (1))) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_lxih_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[3] = method_fetchword(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_shld_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_shld_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime))))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime))))), h_m_regs.w[3]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_shld_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_inxh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[3] = ((h_m_regs.w[3]) + (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inrh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[7];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[7] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcrh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[7];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[7] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvih_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_daa_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        if ((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) || ((((((h_m_regs.b[0]) & (15))) > (9)) ? 1 : 0))) ? 1 : 0)) {
            let tmp = ((0) & 0xffff);
            tmp = ((((h_m_regs.b[0]) + (6))) & 0xffff);
            h_m_regs.b[0] = tmp;
            members.m_AuxVal = ((1) >>> 0);
            members.m_CarryVal = ((((members.m_CarryVal) | (((tmp) & (256))))) >>> 0);
        }
        if ((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) || ((((h_m_regs.b[0]) > (159)) ? 1 : 0))) ? 1 : 0)) {
            h_m_regs.b[0] = ((h_m_regs.b[0]) + (96));
            members.m_CarryVal = ((1) >>> 0);
        }
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((h_m_regs.b[0]) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dadh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((((h_m_regs.w[3]) + (h_m_regs.w[3]))) >>> 0);
        members.m_CarryVal = ((((dst) & (65536))) >>> 0);
        h_m_regs.w[3] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_lhld_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[3] = (__deref_i_lhld_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime))))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime)))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_lhld_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_dcxh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[3] = ((h_m_regs.w[3]) - (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inrl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[6];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[6] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcrl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[6];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[6] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvil_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cma_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = (~h_m_regs.b[0]);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_lxis_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[5] = method_fetchword(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sta_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_sta_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime))))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime))))), h_m_regs.b[0]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_sta_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_inxs_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inrm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = (((__deref_i_inrm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let tmp1 = ((((tmp) + (1))) >>> 0);
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        (__deref_i_inrm_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), ((tmp1) & 0xff)) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_inrm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_dcrm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = (((__deref_i_dcrm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let tmp1 = ((((tmp) - (1))) >>> 0);
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        (__deref_i_dcrm_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), ((tmp1) & 0xff)) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_dcrm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_mvim_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_mvim_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), method_fetch(runtime)) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_mvim_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_stc_80(runtime) {
        const members = runtime.members;
        members.m_CarryVal = ((1) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dads_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let dst = ((((h_m_regs.w[3]) + (h_m_regs.w[5]))) >>> 0);
        members.m_CarryVal = ((((dst) & (65536))) >>> 0);
        h_m_regs.w[3] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_lda_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = (__deref_i_lda_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime))))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (method_fetchword(runtime)))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_lda_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_dcxs_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (1));
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_inra_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[0];
        let tmp1 = ((tmp) + (1));
        members.m_OverVal = (((((tmp) === (127)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_dcra_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = h_m_regs.b[0];
        let tmp1 = ((tmp) - (1));
        members.m_OverVal = (((((tmp) === (128)) ? 1 : 0)) >>> 0);
        members.m_AuxVal = ((((((tmp1) ^ (((tmp) ^ (1))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((tmp1) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = tmp1;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_mvia_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = method_fetch(runtime);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmc_80(runtime) {
        const members = runtime.members;
        members.m_CarryVal = (((((members.m_CarryVal ?? 0)) ? 0 : 1)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbb_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = h_m_regs.b[2];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = h_m_regs.b[5];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbe_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = h_m_regs.b[4];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = h_m_regs.b[7];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = h_m_regs.b[6];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movbm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = (__deref_i_movbm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movbm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movba_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = h_m_regs.b[0];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movcb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = h_m_regs.b[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movcc_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movcd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = h_m_regs.b[5];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movce_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = h_m_regs.b[4];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movch_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = h_m_regs.b[7];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movcl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = h_m_regs.b[6];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movcm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = (__deref_i_movcm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movcm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movca_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = h_m_regs.b[0];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movdb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = h_m_regs.b[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movdc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = h_m_regs.b[2];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movdd_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movde_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = h_m_regs.b[4];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movdh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = h_m_regs.b[7];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movdl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = h_m_regs.b[6];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movdm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = (__deref_i_movdm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movdm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movda_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = h_m_regs.b[0];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_moveb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = h_m_regs.b[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movec_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = h_m_regs.b[2];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_moved_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = h_m_regs.b[5];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movee_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_moveh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = h_m_regs.b[7];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movel_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = h_m_regs.b[6];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movem_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = (__deref_i_movem_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movem_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movea_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = h_m_regs.b[0];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = h_m_regs.b[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = h_m_regs.b[2];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = h_m_regs.b[5];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhe_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = h_m_regs.b[4];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhh_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = h_m_regs.b[6];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movhm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = (__deref_i_movhm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movhm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movha_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = h_m_regs.b[0];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movlb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = h_m_regs.b[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movlc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = h_m_regs.b[2];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movld_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = h_m_regs.b[5];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movle_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = h_m_regs.b[4];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movlh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = h_m_regs.b[7];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movll_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movlm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = (__deref_i_movlm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movlm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movla_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = h_m_regs.b[0];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movmb_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movmb_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[3]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movmb_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movmc_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movmc_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[2]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movmc_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movmd_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movmd_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[5]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movmd_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movme_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movme_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[4]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movme_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movmh_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movmh_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[7]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movmh_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movml_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movml_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[6]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movml_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_hlt_80(runtime) {
        const members = runtime.members;
        members.m_halted = ((1) & 0xff);
        members.m_icount = ((0) | 0);
    }
    function method_i_movma_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        (__deref_i_movma_80(runtime, members.m_program).write_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))), h_m_regs.b[0]) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movma_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movab_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = h_m_regs.b[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movac_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = h_m_regs.b[2];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movad_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = h_m_regs.b[5];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movae_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = h_m_regs.b[4];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movah_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = h_m_regs.b[7];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_moval_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = h_m_regs.b[6];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_movam_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = (__deref_i_movam_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_movam_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_movaa_80(runtime) {
        const members = runtime.members;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_addb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_addc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_addd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adde_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_addh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_addl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_addm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_addm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_addm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adda_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adcb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adcc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adcd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adce_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adch_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adcl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_adcm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_adcm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_adcm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adca_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_subb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_subc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_subd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sube_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_subh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_subl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_subm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_subm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_subm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_suba_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbe_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_sbbm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_sbbm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_sbbm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbba_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anab_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anac_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anad_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anae_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anah_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anal_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_anam_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_anam_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_anam_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_anaa_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xrab_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xrac_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xrad_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xrae_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xrah_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xral_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xram_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_xram_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_xram_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xraa_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_orab_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_orac_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_orad_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_orae_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_orah_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_oral_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_oram_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_oram_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_oram_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_oraa_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmpb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[3]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmpc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[2]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmpd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[5]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmpe_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[4]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmph_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[7]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmpl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[6]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cmpm_80(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        let src = (((__deref_i_cmpm_80(runtime, members.m_program).read_byte?.(((0) ? (method_v33_translate(runtime, ((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3])))) : (((((((((members.m_seg_prefix ?? 0)) && (1)) ? 1 : 0)) ? ((members.m_prefix_base ?? 0)) : (((h_m_sregs[3]) << (4))))) + (h_m_regs.w[3]))))) ?? 0)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cmpm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cmpa_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((h_m_regs.b[0]) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rnz_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rnz_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rnz_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_popb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
        h_m_regs.w[1] = (__deref_i_popb_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0);
    }
    function __deref_i_popb_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jnz_80(runtime) {
        const members = runtime.members;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_jmp_80(runtime) {
        const members = runtime.members;
        members.m_ip = ((method_fetchword(runtime)) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cnz_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cnz_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cnz_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pushb_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_pushb_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), h_m_regs.w[1]) ?? 0);
    }
    function __deref_i_pushb_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_adi_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) + (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst0_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst0_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((0) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst0_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rz_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rz_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rz_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_ret_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
        members.m_ip = (((__deref_i_ret_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_ret_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jz_80(runtime) {
        const members = runtime.members;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cz_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cz_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cz_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_call_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_call_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((addr) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_call_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_aci_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) + (src))) + (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((res) ^ (src))) & (((res) ^ (dst))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst1_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst1_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((8) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst1_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rnc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rnc_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rnc_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_popd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
        h_m_regs.w[2] = (__deref_i_popd_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0);
    }
    function __deref_i_popd_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jnc_80(runtime) {
        const members = runtime.members;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_out_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let port = ((method_fetch(runtime)) & 0xff);
        method_io_write_byte(runtime, port, h_m_regs.b[0]);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cnc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cnc_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cnc_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pushd_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_pushd_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), h_m_regs.w[2]) ?? 0);
    }
    function __deref_i_pushd_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sui_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst2_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst2_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((16) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst2_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rc_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rc_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jc_80(runtime) {
        const members = runtime.members;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_in_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let port = ((method_fetch(runtime)) & 0xff);
        h_m_regs.b[0] = method_io_read_byte(runtime, port);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cc_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cc_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cc_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sbi_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((((dst) - (src))) - (((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst3_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst3_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((24) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst3_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rpo_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rpo_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rpo_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_poph_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
        h_m_regs.w[3] = (__deref_i_poph_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0);
    }
    function __deref_i_poph_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jpo_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) ? 0 : 1)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xthl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let tmp = ((h_m_regs.w[3]) >>> 0);
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
        h_m_regs.w[3] = (__deref_i_xthl_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0);
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_xthl_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), tmp) ?? 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_xthl_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cpo_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cpo_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cpo_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pushh_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_pushh_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), h_m_regs.w[3]) ?? 0);
    }
    function __deref_i_pushh_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_ani_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) & (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst4_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst4_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((32) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst4_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rpe_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rpe_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rpe_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pchl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        members.m_ip = ((h_m_regs.w[3]) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_jpe_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_xchg_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let tmp = ((h_m_regs.w[3]) >>> 0);
        h_m_regs.w[3] = h_m_regs.w[2];
        h_m_regs.w[2] = tmp;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cpe_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cpe_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cpe_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_calln_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetch(runtime)) >>> 0);
        switch (addr) {
            case 237:
                {
                    method_nec_interrupt(runtime, method_fetch(runtime), 0);
                    break;
                }
            case 253:
                {
                    members.m_em = ((1) & 0xff);
                    h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
                    members.m_ip = (((__deref_i_calln_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
                    h_m_regs.w[4] = ((h_m_regs.w[4]) + (2));
                    h_m_sregs[1] = (__deref_i_calln_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535)))))) : (((((h_m_sregs[2]) << (4))) + (((((h_m_regs.w[4]) - (2))) & (65535))))))) ?? 0);
                    method_i_popf(runtime);
                    do {
                        members.m_prefetch_reset = ((1) & 0xff);
                    } while (0);
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
            default:
                {
                    h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
                    (__deref_i_calln_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
                    members.m_ip = ((((addr) | (((method_fetch(runtime)) << (8))))) & 0xffff);
                    do {
                        members.m_prefetch_reset = ((1) & 0xff);
                    } while (0);
                    do {
                        let cc = ((1) | 0);
                        members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
                        members.m_icount = ((((members.m_icount) - (cc))) | 0);
                    } while (0);
                    break;
                }
        }
    }
    function __deref_i_calln_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_xri_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) ^ (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst5_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst5_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((40) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst5_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rp_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rp_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rp_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_popf_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_parity_table = members.parity_table ?? 0;
        let tmp = ((0) & 0xffff);
        h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
        tmp = (((__deref_i_popf_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
        h_m_regs.b[0] = ((tmp) >>> (8));
        members.m_CarryVal = ((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (1))) >>> 0);
        members.m_ParityVal = ((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (4))) ? 0 : 1)) >>> 0);
        members.m_AuxVal = ((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (16))) >>> 0);
        members.m_ZeroVal = ((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (64))) ? 0 : 1)) >>> 0);
        members.m_SignVal = ((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (128))) ? (-1) : (0))) | 0);
        members.m_TF = (((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (256))) === (256)) ? 1 : 0)) & 0xff);
        members.m_IF = (((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (512))) === (512)) ? 1 : 0)) & 0xff);
        members.m_DF = (((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (1024))) === (1024)) ? 1 : 0)) & 0xff);
        members.m_OverVal = ((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (2048))) >>> 0);
        members.m_MF = ((((((((((((((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & (65280))) | (((tmp) & (255))))) & (32768))) === (32768)) ? 1 : 0)) || ((members.m_em ?? 0))) ? 1 : 0)) & 0xff);
    }
    function __deref_i_popf_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_jp_80(runtime) {
        const members = runtime.members;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) ? 0 : 1)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_di_80(runtime) {
        const members = runtime.members;
        members.m_IF = ((0) & 0xff);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cp_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) ? 0 : 1)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cp_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cp_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_pushf_80(runtime) {
        const members = runtime.members;
        const h_parity_table = members.parity_table ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let f = ((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) & 0xffff);
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_pushf_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), ((((h_m_regs.b[0]) << (8))) | (((f) & (255))))) ?? 0);
    }
    function __deref_i_pushf_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_ori_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        dst = ((((dst) | (src))) >>> 0);
        members.m_CarryVal = (((members.m_OverVal = (((members.m_AuxVal = ((0) >>> 0))) >>> 0))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((dst) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        h_m_regs.b[0] = dst;
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst6_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst6_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((48) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst6_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_rm_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        if (((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) + (2));
            members.m_ip = (((__deref_i_rm_80(runtime, members.m_program).read_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535)))))) : (((((h_m_sregs[3]) << (4))) + (((((h_m_regs.w[5]) - (2))) & (65535))))))) ?? 0)) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_sphl_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[5] = h_m_regs.w[3];
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_jm_80(runtime) {
        const members = runtime.members;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) {
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_ei_80(runtime) {
        const members = runtime.members;
        members.m_IF = ((1) & 0xff);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_cm_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let addr = ((method_fetchword(runtime)) >>> 0);
        if (((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) {
            h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
            (__deref_i_cm_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
            members.m_ip = ((addr) & 0xffff);
            do {
                members.m_prefetch_reset = ((1) & 0xff);
            } while (0);
        }
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_cm_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_i_cpi_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        let src = ((method_fetch(runtime)) >>> 0);
        let dst = ((h_m_regs.b[0]) >>> 0);
        let res = ((((dst) - (src))) >>> 0);
        members.m_CarryVal = ((((res) & (256))) >>> 0);
        members.m_OverVal = ((((((((dst) ^ (src))) & (((dst) ^ (res))))) & (128))) >>> 0);
        members.m_AuxVal = ((((((res) ^ (((src) ^ (dst))))) & (16))) >>> 0);
        members.m_SignVal = (((members.m_ZeroVal = (((members.m_ParityVal = ((((res) << 24 >> 24)) >>> 0))) >>> 0))) | 0);
        dst = ((((res) & 0xff)) >>> 0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function method_i_rst7_80(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_regs.w[5] = ((h_m_regs.w[5]) - (2));
        (__deref_i_rst7_80(runtime, members.m_program).write_word_unaligned?.(((0) ? (method_v33_translate(runtime, ((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))) : (((((h_m_sregs[3]) << (4))) + (h_m_regs.w[5])))), (members.m_ip ?? 0)) ?? 0);
        members.m_ip = ((56) & 0xffff);
        do {
            members.m_prefetch_reset = ((1) & 0xff);
        } while (0);
        do {
            let cc = ((1) | 0);
            members.m_cur_cycles = ((((members.m_cur_cycles) + (cc))) | 0);
            members.m_icount = ((((members.m_icount) - (cc))) | 0);
        } while (0);
    }
    function __deref_i_rst7_80(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_set_int_line(runtime, state) {
        const members = runtime.members;
        members.m_irq_state = ((state) >>> 0);
        if ((((state) === (0)) ? 1 : 0)) {
            members.m_pending_irq = ((((members.m_pending_irq) & (-2))) >>> 0);
        }
        else {
            members.m_pending_irq = ((((members.m_pending_irq) | (1))) >>> 0);
            members.m_halted = ((0) & 0xff);
        }
    }
    function method_set_nmi_line(runtime, state) {
        const members = runtime.members;
        if (((((members.m_nmi_state ?? 0)) === (state)) ? 1 : 0)) {
            return;
        }
        members.m_nmi_state = ((state) >>> 0);
        if ((((state) !== (0)) ? 1 : 0)) {
            members.m_pending_irq = ((((members.m_pending_irq) | (2))) >>> 0);
            members.m_halted = ((0) & 0xff);
        }
    }
    function method_set_poll_line(runtime, state) {
        const members = runtime.members;
        members.m_poll_state = ((state) >>> 0);
    }
    function method_execute_set_input(runtime, irqline, state) {
        const members = runtime.members;
        switch (irqline) {
            case 0:
                {
                    method_set_int_line(runtime, state);
                    break;
                }
            case -1:
                {
                    method_set_nmi_line(runtime, state);
                    break;
                }
            case 20:
                {
                    method_set_poll_line(runtime, state);
                    break;
                }
        }
    }
    function method_device_start(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["NAME"], __L1 = __l["save_item"], __L2 = __l["space"];
        let __t0;
        const h_parity_table = members.parity_table ?? 0;
        const h_Mod_RM = members.Mod_RM ?? 0;
        const h_m_regs = members.m_regs ?? 0;
        const h_m_sregs = members.m_sregs ?? 0;
        let i = 0;
        let j = 0;
        let c = 0;
        for (i = 0; (((i) < (256)) ? 1 : 0); i = ((i) + (1))) {
            for (j = i, c = 0; (((j) > (0)) ? 1 : 0); j = ((j) >>> (1))) {
                if (((j) & (1))) {
                    c = ((c) + (1));
                }
            }
            h_parity_table[i] = ((((c) & (1))) ? 0 : 1);
        }
        for (i = 0; (((i) < (256)) ? 1 : 0); i = ((i) + (1))) {
            h_Mod_RM.reg.b[i] = __mame_table_5[((((((i) & (56))) >>> (3))) & 7)];
            h_Mod_RM.reg.w[i] = __mame_table_6[((((((i) & (56))) >>> (3))) & 7)];
        }
        for (i = 192; (((i) < (256)) ? 1 : 0); i = ((i) + (1))) {
            h_Mod_RM.RM.w[i] = __mame_table_6[((((i) & (7))) & 7)];
            h_Mod_RM.RM.b[i] = __mame_table_5[((((i) & (7))) & 7)];
        }
        members.m_no_interrupt = ((0) & 0xff);
        members.m_cur_cycles = ((0) | 0);
        members.m_prefetch_count = ((0) | 0);
        members.m_prefetch_reset = ((0) & 0xff);
        members.m_prefix_base = ((0) >>> 0);
        members.m_seg_prefix = ((0) & 0xff);
        members.m_EA = ((0) >>> 0);
        members.m_EO = ((0) & 0xffff);
        members.m_E16 = ((0) & 0xffff);
        members.m_debugger_temp = ((0) >>> 0);
        members.m_ip = ((0) & 0xffff);
        members.m_prev_ip = ((0) & 0xffff);
        members.m_rep_ip = ((0) & 0xffff);
        cppMemset(runtime, h_m_regs.w, 0, 16);
        cppMemset(runtime, h_m_sregs, 0, 8);
        (__L1 ? __L1((__L0 ? __L0(h_m_regs.w) : runtime.macro("NAME", h_m_regs.w))) : runtime.macro("save_item", (__L0 ? __L0(h_m_regs.w) : runtime.macro("NAME", h_m_regs.w))));
        (__L1 ? __L1((__L0 ? __L0(h_m_sregs) : runtime.macro("NAME", h_m_sregs))) : runtime.macro("save_item", (__L0 ? __L0(h_m_sregs) : runtime.macro("NAME", h_m_sregs))));
        (__L1 ? __L1((__L0 ? __L0((members.m_ip ?? 0)) : runtime.macro("NAME", (members.m_ip ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_ip ?? 0)) : runtime.macro("NAME", (members.m_ip ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_prev_ip ?? 0)) : runtime.macro("NAME", (members.m_prev_ip ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_prev_ip ?? 0)) : runtime.macro("NAME", (members.m_prev_ip ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_rep_ip ?? 0)) : runtime.macro("NAME", (members.m_rep_ip ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_rep_ip ?? 0)) : runtime.macro("NAME", (members.m_rep_ip ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_TF ?? 0)) : runtime.macro("NAME", (members.m_TF ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_TF ?? 0)) : runtime.macro("NAME", (members.m_TF ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_IF ?? 0)) : runtime.macro("NAME", (members.m_IF ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_IF ?? 0)) : runtime.macro("NAME", (members.m_IF ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_DF ?? 0)) : runtime.macro("NAME", (members.m_DF ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_DF ?? 0)) : runtime.macro("NAME", (members.m_DF ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_MF ?? 0)) : runtime.macro("NAME", (members.m_MF ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_MF ?? 0)) : runtime.macro("NAME", (members.m_MF ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_SignVal ?? 0)) : runtime.macro("NAME", (members.m_SignVal ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_SignVal ?? 0)) : runtime.macro("NAME", (members.m_SignVal ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_AuxVal ?? 0)) : runtime.macro("NAME", (members.m_AuxVal ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_AuxVal ?? 0)) : runtime.macro("NAME", (members.m_AuxVal ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_OverVal ?? 0)) : runtime.macro("NAME", (members.m_OverVal ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_OverVal ?? 0)) : runtime.macro("NAME", (members.m_OverVal ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_ZeroVal ?? 0)) : runtime.macro("NAME", (members.m_ZeroVal ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_ZeroVal ?? 0)) : runtime.macro("NAME", (members.m_ZeroVal ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_CarryVal ?? 0)) : runtime.macro("NAME", (members.m_CarryVal ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_CarryVal ?? 0)) : runtime.macro("NAME", (members.m_CarryVal ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_ParityVal ?? 0)) : runtime.macro("NAME", (members.m_ParityVal ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_ParityVal ?? 0)) : runtime.macro("NAME", (members.m_ParityVal ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_pending_irq ?? 0)) : runtime.macro("NAME", (members.m_pending_irq ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_pending_irq ?? 0)) : runtime.macro("NAME", (members.m_pending_irq ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_nmi_state ?? 0)) : runtime.macro("NAME", (members.m_nmi_state ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_nmi_state ?? 0)) : runtime.macro("NAME", (members.m_nmi_state ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_irq_state ?? 0)) : runtime.macro("NAME", (members.m_irq_state ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_irq_state ?? 0)) : runtime.macro("NAME", (members.m_irq_state ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_poll_state ?? 0)) : runtime.macro("NAME", (members.m_poll_state ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_poll_state ?? 0)) : runtime.macro("NAME", (members.m_poll_state ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_no_interrupt ?? 0)) : runtime.macro("NAME", (members.m_no_interrupt ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_no_interrupt ?? 0)) : runtime.macro("NAME", (members.m_no_interrupt ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_halted ?? 0)) : runtime.macro("NAME", (members.m_halted ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_halted ?? 0)) : runtime.macro("NAME", (members.m_halted ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_rep_params ?? 0)) : runtime.macro("NAME", (members.m_rep_params ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_rep_params ?? 0)) : runtime.macro("NAME", (members.m_rep_params ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_prefetch_count ?? 0)) : runtime.macro("NAME", (members.m_prefetch_count ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_prefetch_count ?? 0)) : runtime.macro("NAME", (members.m_prefetch_count ?? 0)))));
        (__L1 ? __L1((__L0 ? __L0((members.m_prefetch_reset ?? 0)) : runtime.macro("NAME", (members.m_prefetch_reset ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_prefetch_reset ?? 0)) : runtime.macro("NAME", (members.m_prefetch_reset ?? 0)))));
        members.m_program = (__L2 ? __L2(0) : runtime.macro("space", 0));
        if (((Number((__t0 = __deref_device_start(runtime, members.m_program), typeof __t0.data_width === 'function' ? __t0.data_width() : typeof __t0.data_width === 'number' || typeof __t0.data_width === 'boolean' ? __t0.data_width : runtime.container(members.m_program, "data_width"))) === Number(8)) ? 1 : 0)) {
            members.m_cache8 = (members.m_program ?? 0);
            members.m_dr8 = ((address) => {
                return ((members.m_cache8).read_byte?.(address) ?? 0);
            });
        }
        else {
            if (0) {
                (__L1 ? __L1((__L0 ? __L0((members.m_xa ?? 0)) : runtime.macro("NAME", (members.m_xa ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_xa ?? 0)) : runtime.macro("NAME", (members.m_xa ?? 0)))));
                members.m_cache16 = (members.m_program ?? 0);
                members.m_dr8 = ((address) => {
                    return ((members.m_cache16).read_byte?.(method_v33_translate(runtime, address)) ?? 0);
                });
            }
            else {
                members.m_cache16 = (members.m_program ?? 0);
                members.m_dr8 = ((address) => {
                    return ((members.m_cache16).read_byte?.(address) ?? 0);
                });
            }
        }
        members.m_io = (__L2 ? __L2(2) : runtime.macro("space", 2));
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        if (0) {
            /* state_add: no effect */
        }
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* state_add(...)...: no effect */
        /* set_icountptr: no effect */
    }
    function __deref_device_start(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_state_import(runtime, entry) {
        const members = runtime.members;
        let __t0;
        const h_m_sregs = members.m_sregs ?? 0;
        switch ((__t0 = __deref_state_import(runtime, entry), typeof __t0.index === 'function' ? __t0.index() : typeof __t0.index === 'number' || typeof __t0.index === 'boolean' ? __t0.index : runtime.container(entry, "index"))) {
            case -1:
                {
                    if (((((((members.m_debugger_temp ?? 0)) - (((h_m_sregs[1]) << (4))))) < (65536)) ? 1 : 0)) {
                        members.m_ip = (((((members.m_debugger_temp ?? 0)) - (((h_m_sregs[1]) << (4))))) & 0xffff);
                    }
                    else {
                        h_m_sregs[1] = (((members.m_debugger_temp ?? 0)) >>> (4));
                        members.m_ip = (((((members.m_debugger_temp ?? 0)) & (15))) & 0xffff);
                    }
                    members.m_prev_ip = (((members.m_ip ?? 0)) & 0xffff);
                    break;
                }
            case 21:
                {
                    members.m_CarryVal = (((((members.m_debugger_temp ?? 0)) & (1))) >>> 0);
                    members.m_ParityVal = (((((((members.m_debugger_temp ?? 0)) & (4))) ? 0 : 1)) >>> 0);
                    members.m_AuxVal = (((((members.m_debugger_temp ?? 0)) & (16))) >>> 0);
                    members.m_ZeroVal = (((((((members.m_debugger_temp ?? 0)) & (64))) ? 0 : 1)) >>> 0);
                    members.m_SignVal = (((((((members.m_debugger_temp ?? 0)) & (128))) ? (-1) : (0))) | 0);
                    members.m_TF = ((((((((members.m_debugger_temp ?? 0)) & (256))) === (256)) ? 1 : 0)) & 0xff);
                    members.m_IF = ((((((((members.m_debugger_temp ?? 0)) & (512))) === (512)) ? 1 : 0)) & 0xff);
                    members.m_DF = ((((((((members.m_debugger_temp ?? 0)) & (1024))) === (1024)) ? 1 : 0)) & 0xff);
                    members.m_OverVal = (((((members.m_debugger_temp ?? 0)) & (2048))) >>> 0);
                    members.m_MF = (((((((((((members.m_debugger_temp ?? 0)) & (32768))) === (32768)) ? 1 : 0)) || ((members.m_em ?? 0))) ? 1 : 0)) & 0xff);
                    break;
                }
        }
    }
    function __deref_state_import(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_state_export(runtime, entry) {
        const members = runtime.members;
        let __t0;
        const h_m_sregs = members.m_sregs ?? 0;
        const h_parity_table = members.parity_table ?? 0;
        switch ((__t0 = __deref_state_export(runtime, entry), typeof __t0.index === 'function' ? __t0.index() : typeof __t0.index === 'number' || typeof __t0.index === 'boolean' ? __t0.index : runtime.container(entry, "index"))) {
            case -1:
                {
                    members.m_debugger_temp = ((((((h_m_sregs[1]) << (4))) + ((members.m_ip ?? 0)))) >>> 0);
                    break;
                }
            case -2:
                {
                    members.m_debugger_temp = ((((((h_m_sregs[1]) << (4))) + ((members.m_prev_ip ?? 0)))) >>> 0);
                    break;
                }
            case 21:
                {
                    members.m_debugger_temp = ((((((((((((((((((((((((((((((((members.m_CarryVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) | (2))) | (((((h_parity_table[(((members.m_ParityVal ?? 0)) & 0xff)]) | 0)) << (2))))) | (((((((((members.m_AuxVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (4))))) | (((((((((members.m_ZeroVal ?? 0)) === (0)) ? 1 : 0)) | 0)) << (6))))) | (((((((((members.m_SignVal ?? 0)) < (0)) ? 1 : 0)) | 0)) << (7))))) | ((((members.m_TF ?? 0)) << (8))))) | ((((members.m_IF ?? 0)) << (9))))) | ((((members.m_DF ?? 0)) << (10))))) | (((((((((members.m_OverVal ?? 0)) !== (0)) ? 1 : 0)) | 0)) << (11))))) | (28672))) | ((((members.m_MF ?? 0)) << (15))))) & 0xffff)) >>> 0);
                    break;
                }
        }
    }
    function __deref_state_export(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_execute_run(runtime) {
        const members = runtime.members;
        if ((members.m_halted ?? 0)) {
            /* debugger_wait_hook: no effect */
            members.m_icount = ((0) | 0);
            return;
        }
        while (((((members.m_icount ?? 0)) > (0)) ? 1 : 0)) {
            members.m_prev_ip = (((members.m_ip ?? 0)) & 0xffff);
            if (((((members.m_pending_irq ?? 0)) && (((((members.m_no_interrupt ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
                if ((((members.m_pending_irq ?? 0)) & (2))) {
                    method_external_int(runtime);
                }
                else {
                    if ((members.m_IF ?? 0)) {
                        method_external_int(runtime);
                    }
                }
            }
            if ((members.m_no_interrupt ?? 0)) {
                members.m_no_interrupt = ((((members.m_no_interrupt) - (1))) & 0xff);
            }
            /* debugger_instruction_hook: no effect */
            members.m_cur_cycles = ((0) | 0);
            if ((members.m_rep_params ?? 0)) {
                method_cont_rep(runtime);
            }
            else {
                if ((members.m_MF ?? 0)) {
                    __mame_dispatch_0[((method_fetchop(runtime)) & 255)](runtime);
                }
                else {
                    __mame_dispatch_2[((method_fetchop(runtime)) & 255)](runtime);
                }
            }
            method_do_prefetch(runtime);
        }
    }
    function method_external_int(runtime) {
        const members = runtime.members;
        if ((((members.m_pending_irq ?? 0)) & (2))) {
            method_nec_interrupt(runtime, 2, 2);
            members.m_pending_irq = ((((members.m_pending_irq) & (-3))) >>> 0);
        }
        else {
            if ((members.m_pending_irq ?? 0)) {
                method_nec_interrupt(runtime, ((-1) >>> 0), 1);
                members.m_irq_state = ((0) >>> 0);
                members.m_pending_irq = ((((members.m_pending_irq) & (-2))) >>> 0);
            }
        }
    }
    function method_cont_rep(runtime) {
        const members = runtime.members;
        members.m_ip = (((members.m_rep_ip ?? 0)) & 0xffff);
        members.m_seg_prefix = ((((((((members.m_rep_params ?? 0)) >>> (2)) & 1)) ? 1 : 0)) & 0xff);
        let opcode = (((((members.m_rep_params ?? 0)) & (3))) & 0xff);
        let next = (((((((members.m_rep_params ?? 0)) >>> (8))) & (255))) & 0xff);
        members.m_rep_params = ((0) >>> 0);
        switch (opcode) {
            case 0:
                {
                    method_do_repnc(runtime, next);
                    break;
                }
            case 1:
                {
                    method_do_repc(runtime, next);
                    break;
                }
            case 2:
                {
                    method_do_repne(runtime, next);
                    break;
                }
            case 3:
                {
                    method_do_repe(runtime, next);
                    break;
                }
        }
    }
    function method_do_prefetch(runtime) {
        const members = runtime.members;
        const h_m_prefetch_cycles = members.m_prefetch_cycles ?? 0;
        const h_m_prefetch_size = members.m_prefetch_size ?? 0;
        while (((((members.m_prefetch_count ?? 0)) < (0)) ? 1 : 0)) {
            members.m_prefetch_count = ((((members.m_prefetch_count) + (1))) | 0);
            if (((((members.m_cur_cycles ?? 0)) > (h_m_prefetch_cycles)) ? 1 : 0)) {
                members.m_cur_cycles = ((((members.m_cur_cycles) - (h_m_prefetch_cycles))) | 0);
            }
            else {
                members.m_icount = ((((members.m_icount) - (h_m_prefetch_cycles))) | 0);
            }
        }
        if ((members.m_prefetch_reset ?? 0)) {
            members.m_prefetch_count = ((0) | 0);
            members.m_prefetch_reset = ((0) & 0xff);
            return;
        }
        while ((((((((members.m_cur_cycles ?? 0)) >= (h_m_prefetch_cycles)) ? 1 : 0)) && (((((members.m_prefetch_count ?? 0)) < (h_m_prefetch_size)) ? 1 : 0))) ? 1 : 0)) {
            members.m_cur_cycles = ((((members.m_cur_cycles) - (h_m_prefetch_cycles))) | 0);
            members.m_prefetch_count = ((((members.m_prefetch_count) + (1))) | 0);
        }
    }
    function method_execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((80) >>> 0);
    }
    function method_execute_input_edge_triggered(runtime, inputnum) {
        const members = runtime.members;
        return (((inputnum) === (-1)) ? 1 : 0);
    }
    function method_get_mode(runtime) {
        const members = runtime.members;
        return (((members.m_MF ?? 0)) | 0);
    }
    function method_nec_common_device__execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_nec_common_device__execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((80) >>> 0);
    }
    function method_nec_common_device__execute_input_edge_triggered(runtime, inputnum) {
        const members = runtime.members;
        return (((inputnum) === (-1)) ? 1 : 0);
    }
    function method_nec_common_device__get_mode(runtime) {
        const members = runtime.members;
        return (((members.m_MF ?? 0)) | 0);
    }
    function method_nec_common_device__io_read_byte(runtime, a) {
        const members = runtime.members;
        return (((__deref_nec_common_device__io_read_byte(runtime, members.m_io).read_byte?.(a) ?? 0)) & 0xff);
    }
    function __deref_nec_common_device__io_read_byte(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_nec_common_device__io_read_word(runtime, a) {
        const members = runtime.members;
        return (((__deref_nec_common_device__io_read_word(runtime, members.m_io).read_word_unaligned?.(a) ?? 0)) & 0xffff);
    }
    function __deref_nec_common_device__io_read_word(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method___state_read_0(runtime) {
        const members = runtime.members;
        return (members.m_ip ?? 0);
    }
    function method___state_write_0(runtime, value) {
        const members = runtime.members;
        members.m_ip = ((value) & 0xffff);
    }
    function method___state_read_1(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_1(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_2(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[0];
    }
    function method___state_write_2(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[0] = value;
    }
    function method___state_read_3(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[1];
    }
    function method___state_write_3(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[1] = value;
    }
    function method___state_read_4(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[2];
    }
    function method___state_write_4(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[2] = value;
    }
    function method___state_read_5(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[3];
    }
    function method___state_write_5(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[3] = value;
    }
    function method___state_read_6(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[4];
    }
    function method___state_write_6(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[4] = value;
    }
    function method___state_read_7(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[5];
    }
    function method___state_write_7(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[5] = value;
    }
    function method___state_read_8(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[6];
    }
    function method___state_write_8(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[6] = value;
    }
    function method___state_read_9(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.w[7];
    }
    function method___state_write_9(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.w[7] = value;
    }
    function method___state_read_10(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        return h_m_sregs[0];
    }
    function method___state_write_10(runtime, value) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_sregs[0] = value;
    }
    function method___state_read_11(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        return h_m_sregs[1];
    }
    function method___state_write_11(runtime, value) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_sregs[1] = value;
    }
    function method___state_read_12(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        return h_m_sregs[2];
    }
    function method___state_write_12(runtime, value) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_sregs[2] = value;
    }
    function method___state_read_13(runtime) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        return h_m_sregs[3];
    }
    function method___state_write_13(runtime, value) {
        const members = runtime.members;
        const h_m_sregs = members.m_sregs ?? 0;
        h_m_sregs[3] = value;
    }
    function method___state_read_14(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[0];
    }
    function method___state_write_14(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[0] = value;
    }
    function method___state_read_15(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[1];
    }
    function method___state_write_15(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[1] = value;
    }
    function method___state_read_16(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[2];
    }
    function method___state_write_16(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[2] = value;
    }
    function method___state_read_17(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[3];
    }
    function method___state_write_17(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[3] = value;
    }
    function method___state_read_18(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[4];
    }
    function method___state_write_18(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[4] = value;
    }
    function method___state_read_19(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[5];
    }
    function method___state_write_19(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[5] = value;
    }
    function method___state_read_20(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[6];
    }
    function method___state_write_20(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[6] = value;
    }
    function method___state_read_21(runtime) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        return h_m_regs.b[7];
    }
    function method___state_write_21(runtime, value) {
        const members = runtime.members;
        const h_m_regs = members.m_regs ?? 0;
        h_m_regs.b[7] = value;
    }
    function method___state_read_22(runtime) {
        const members = runtime.members;
        return (members.m_xa ?? 0);
    }
    function method___state_write_22(runtime, value) {
        const members = runtime.members;
        members.m_xa = ((value) ? 1 : 0);
    }
    function method___state_read_23(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_23(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_24(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_24(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_25(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_25(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method_device_start__lambda0(runtime, address) {
        const members = runtime.members;
        return ((members.m_cache8).read_byte?.(address) ?? 0);
    }
    function method_device_start__lambda1(runtime, address) {
        const members = runtime.members;
        return ((members.m_cache16).read_byte?.(method_v33_translate(runtime, address)) ?? 0);
    }
    function method_device_start__lambda2(runtime, address) {
        const members = runtime.members;
        return ((members.m_cache16).read_byte?.(address) ?? 0);
    }
    const __mame_dispatch_0 = [method_i_add_br8, method_i_add_wr16, method_i_add_r8b, method_i_add_r16w, method_i_add_ald8, method_i_add_axd16, method_i_push_es, method_i_pop_es, method_i_or_br8, method_i_or_wr16, method_i_or_r8b, method_i_or_r16w, method_i_or_ald8, method_i_or_axd16, method_i_push_cs, method_i_pre_nec, method_i_adc_br8, method_i_adc_wr16, method_i_adc_r8b, method_i_adc_r16w, method_i_adc_ald8, method_i_adc_axd16, method_i_push_ss, method_i_pop_ss, method_i_sbb_br8, method_i_sbb_wr16, method_i_sbb_r8b, method_i_sbb_r16w, method_i_sbb_ald8, method_i_sbb_axd16, method_i_push_ds, method_i_pop_ds, method_i_and_br8, method_i_and_wr16, method_i_and_r8b, method_i_and_r16w, method_i_and_ald8, method_i_and_axd16, method_i_es, method_i_daa, method_i_sub_br8, method_i_sub_wr16, method_i_sub_r8b, method_i_sub_r16w, method_i_sub_ald8, method_i_sub_axd16, method_i_cs, method_i_das, method_i_xor_br8, method_i_xor_wr16, method_i_xor_r8b, method_i_xor_r16w, method_i_xor_ald8, method_i_xor_axd16, method_i_ss, method_i_aaa, method_i_cmp_br8, method_i_cmp_wr16, method_i_cmp_r8b, method_i_cmp_r16w, method_i_cmp_ald8, method_i_cmp_axd16, method_i_ds, method_i_aas, method_i_inc_ax, method_i_inc_cx, method_i_inc_dx, method_i_inc_bx, method_i_inc_sp, method_i_inc_bp, method_i_inc_si, method_i_inc_di, method_i_dec_ax, method_i_dec_cx, method_i_dec_dx, method_i_dec_bx, method_i_dec_sp, method_i_dec_bp, method_i_dec_si, method_i_dec_di, method_i_push_ax, method_i_push_cx, method_i_push_dx, method_i_push_bx, method_i_push_sp, method_i_push_bp, method_i_push_si, method_i_push_di, method_i_pop_ax, method_i_pop_cx, method_i_pop_dx, method_i_pop_bx, method_i_pop_sp, method_i_pop_bp, method_i_pop_si, method_i_pop_di, method_i_pusha, method_i_popa, method_i_chkind, method_i_invalid, method_i_repnc, method_i_repc, method_i_invalid, method_i_invalid, method_i_push_d16, method_i_imul_d16, method_i_push_d8, method_i_imul_d8, method_i_insb, method_i_insw, method_i_outsb, method_i_outsw, method_i_jo, method_i_jno, method_i_jc, method_i_jnc, method_i_jz, method_i_jnz, method_i_jce, method_i_jnce, method_i_js, method_i_jns, method_i_jp, method_i_jnp, method_i_jl, method_i_jnl, method_i_jle, method_i_jnle, method_i_80pre, method_i_81pre, method_i_82pre, method_i_83pre, method_i_test_br8, method_i_test_wr16, method_i_xchg_br8, method_i_xchg_wr16, method_i_mov_br8, method_i_mov_wr16, method_i_mov_r8b, method_i_mov_r16w, method_i_mov_wsreg, method_i_lea, method_i_mov_sregw, method_i_popw, method_i_nop, method_i_xchg_axcx, method_i_xchg_axdx, method_i_xchg_axbx, method_i_xchg_axsp, method_i_xchg_axbp, method_i_xchg_axsi, method_i_xchg_axdi, method_i_cbw, method_i_cwd, method_i_call_far, method_i_wait, method_i_pushf, method_i_popf, method_i_sahf, method_i_lahf, method_i_mov_aldisp, method_i_mov_axdisp, method_i_mov_dispal, method_i_mov_dispax, method_i_movsb, method_i_movsw, method_i_cmpsb, method_i_cmpsw, method_i_test_ald8, method_i_test_axd16, method_i_stosb, method_i_stosw, method_i_lodsb, method_i_lodsw, method_i_scasb, method_i_scasw, method_i_mov_ald8, method_i_mov_cld8, method_i_mov_dld8, method_i_mov_bld8, method_i_mov_ahd8, method_i_mov_chd8, method_i_mov_dhd8, method_i_mov_bhd8, method_i_mov_axd16, method_i_mov_cxd16, method_i_mov_dxd16, method_i_mov_bxd16, method_i_mov_spd16, method_i_mov_bpd16, method_i_mov_sid16, method_i_mov_did16, method_i_rotshft_bd8, method_i_rotshft_wd8, method_i_ret_d16, method_i_ret, method_i_les_dw, method_i_lds_dw, method_i_mov_bd8, method_i_mov_wd16, method_i_enter, method_i_leave, method_i_retf_d16, method_i_retf, method_i_int3, method_i_int, method_i_into, method_i_iret, method_i_rotshft_b, method_i_rotshft_w, method_i_rotshft_bcl, method_i_rotshft_wcl, method_i_aam, method_i_aad, method_i_setalc, method_i_trans, method_i_fpo, method_i_fpo, method_i_fpo, method_i_fpo, method_i_fpo, method_i_fpo, method_i_fpo, method_i_fpo, method_i_loopne, method_i_loope, method_i_loop, method_i_jcxz, method_i_inal, method_i_inax, method_i_outal, method_i_outax, method_i_call_d16, method_i_jmp_d16, method_i_jmp_far, method_i_jmp_d8, method_i_inaldx, method_i_inaxdx, method_i_outdxal, method_i_outdxax, method_i_lock, method_i_invalid, method_i_repne, method_i_repe, method_i_hlt, method_i_cmc, method_i_f6pre, method_i_f7pre, method_i_clc, method_i_stc, method_i_di, method_i_ei, method_i_cld, method_i_std, method_i_fepre, method_i_ffpre];
    const __mame_dispatch_1 = [method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_000, method_EA_001, method_EA_002, method_EA_003, method_EA_004, method_EA_005, method_EA_006, method_EA_007, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_100, method_EA_101, method_EA_102, method_EA_103, method_EA_104, method_EA_105, method_EA_106, method_EA_107, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207, method_EA_200, method_EA_201, method_EA_202, method_EA_203, method_EA_204, method_EA_205, method_EA_206, method_EA_207];
    const __mame_dispatch_2 = [method_i_nop_80, method_i_lxib_80, method_i_staxb_80, method_i_inxb_80, method_i_inrb_80, method_i_dcrb_80, method_i_mvib_80, method_i_rlc_80, method_i_nop_80, method_i_dadb_80, method_i_ldaxb_80, method_i_dcxb_80, method_i_inrc_80, method_i_dcrc_80, method_i_mvic_80, method_i_rrc_80, method_i_nop_80, method_i_lxid_80, method_i_staxd_80, method_i_inxd_80, method_i_inrd_80, method_i_dcrd_80, method_i_mvid_80, method_i_ral_80, method_i_nop_80, method_i_dadd_80, method_i_ldaxd_80, method_i_dcxd_80, method_i_inre_80, method_i_dcre_80, method_i_mvie_80, method_i_rar_80, method_i_nop_80, method_i_lxih_80, method_i_shld_80, method_i_inxh_80, method_i_inrh_80, method_i_dcrh_80, method_i_mvih_80, method_i_daa_80, method_i_nop_80, method_i_dadh_80, method_i_lhld_80, method_i_dcxh_80, method_i_inrl_80, method_i_dcrl_80, method_i_mvil_80, method_i_cma_80, method_i_nop_80, method_i_lxis_80, method_i_sta_80, method_i_inxs_80, method_i_inrm_80, method_i_dcrm_80, method_i_mvim_80, method_i_stc_80, method_i_nop_80, method_i_dads_80, method_i_lda_80, method_i_dcxs_80, method_i_inra_80, method_i_dcra_80, method_i_mvia_80, method_i_cmc_80, method_i_movbb_80, method_i_movbc_80, method_i_movbd_80, method_i_movbe_80, method_i_movbh_80, method_i_movbl_80, method_i_movbm_80, method_i_movba_80, method_i_movcb_80, method_i_movcc_80, method_i_movcd_80, method_i_movce_80, method_i_movch_80, method_i_movcl_80, method_i_movcm_80, method_i_movca_80, method_i_movdb_80, method_i_movdc_80, method_i_movdd_80, method_i_movde_80, method_i_movdh_80, method_i_movdl_80, method_i_movdm_80, method_i_movda_80, method_i_moveb_80, method_i_movec_80, method_i_moved_80, method_i_movee_80, method_i_moveh_80, method_i_movel_80, method_i_movem_80, method_i_movea_80, method_i_movhb_80, method_i_movhc_80, method_i_movhd_80, method_i_movhe_80, method_i_movhh_80, method_i_movhl_80, method_i_movhm_80, method_i_movha_80, method_i_movlb_80, method_i_movlc_80, method_i_movld_80, method_i_movle_80, method_i_movlh_80, method_i_movll_80, method_i_movlm_80, method_i_movla_80, method_i_movmb_80, method_i_movmc_80, method_i_movmd_80, method_i_movme_80, method_i_movmh_80, method_i_movml_80, method_i_hlt_80, method_i_movma_80, method_i_movab_80, method_i_movac_80, method_i_movad_80, method_i_movae_80, method_i_movah_80, method_i_moval_80, method_i_movam_80, method_i_movaa_80, method_i_addb_80, method_i_addc_80, method_i_addd_80, method_i_adde_80, method_i_addh_80, method_i_addl_80, method_i_addm_80, method_i_adda_80, method_i_adcb_80, method_i_adcc_80, method_i_adcd_80, method_i_adce_80, method_i_adch_80, method_i_adcl_80, method_i_adcm_80, method_i_adca_80, method_i_subb_80, method_i_subc_80, method_i_subd_80, method_i_sube_80, method_i_subh_80, method_i_subl_80, method_i_subm_80, method_i_suba_80, method_i_sbbb_80, method_i_sbbc_80, method_i_sbbd_80, method_i_sbbe_80, method_i_sbbh_80, method_i_sbbl_80, method_i_sbbm_80, method_i_sbba_80, method_i_anab_80, method_i_anac_80, method_i_anad_80, method_i_anae_80, method_i_anah_80, method_i_anal_80, method_i_anam_80, method_i_anaa_80, method_i_xrab_80, method_i_xrac_80, method_i_xrad_80, method_i_xrae_80, method_i_xrah_80, method_i_xral_80, method_i_xram_80, method_i_xraa_80, method_i_orab_80, method_i_orac_80, method_i_orad_80, method_i_orae_80, method_i_orah_80, method_i_oral_80, method_i_oram_80, method_i_oraa_80, method_i_cmpb_80, method_i_cmpc_80, method_i_cmpd_80, method_i_cmpe_80, method_i_cmph_80, method_i_cmpl_80, method_i_cmpm_80, method_i_cmpa_80, method_i_rnz_80, method_i_popb_80, method_i_jnz_80, method_i_jmp_80, method_i_cnz_80, method_i_pushb_80, method_i_adi_80, method_i_rst0_80, method_i_rz_80, method_i_ret_80, method_i_jz_80, method_i_jmp_80, method_i_cz_80, method_i_call_80, method_i_aci_80, method_i_rst1_80, method_i_rnc_80, method_i_popd_80, method_i_jnc_80, method_i_out_80, method_i_cnc_80, method_i_pushd_80, method_i_sui_80, method_i_rst2_80, method_i_rc_80, method_i_ret_80, method_i_jc_80, method_i_in_80, method_i_cc_80, method_i_call_80, method_i_sbi_80, method_i_rst3_80, method_i_rpo_80, method_i_poph_80, method_i_jpo_80, method_i_xthl_80, method_i_cpo_80, method_i_pushh_80, method_i_ani_80, method_i_rst4_80, method_i_rpe_80, method_i_pchl_80, method_i_jpe_80, method_i_xchg_80, method_i_cpe_80, method_i_calln_80, method_i_xri_80, method_i_rst5_80, method_i_rp_80, method_i_popf_80, method_i_jp_80, method_i_di_80, method_i_cp_80, method_i_pushf_80, method_i_ori_80, method_i_rst6_80, method_i_rm_80, method_i_sphl_80, method_i_jm_80, method_i_ei_80, method_i_cm_80, method_i_call_80, method_i_cpi_80, method_i_rst7_80];
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "v33_translate": method_v33_translate,
        "EA_000": method_EA_000,
        "EA_001": method_EA_001,
        "EA_002": method_EA_002,
        "EA_003": method_EA_003,
        "EA_004": method_EA_004,
        "EA_005": method_EA_005,
        "EA_006": method_EA_006,
        "fetch": method_fetch,
        "prefetch": method_prefetch,
        "EA_007": method_EA_007,
        "EA_100": method_EA_100,
        "EA_101": method_EA_101,
        "EA_102": method_EA_102,
        "EA_103": method_EA_103,
        "EA_104": method_EA_104,
        "EA_105": method_EA_105,
        "EA_106": method_EA_106,
        "EA_107": method_EA_107,
        "EA_200": method_EA_200,
        "EA_201": method_EA_201,
        "EA_202": method_EA_202,
        "EA_203": method_EA_203,
        "EA_204": method_EA_204,
        "EA_205": method_EA_205,
        "EA_206": method_EA_206,
        "EA_207": method_EA_207,
        "nec_interrupt": method_nec_interrupt,
        "i_pushf": method_i_pushf,
        "nec_brk": method_nec_brk,
        "start_rep": method_start_rep,
        "fetchop": method_fetchop,
        "do_repnc": method_do_repnc,
        "i_insb": method_i_insb,
        "io_read_byte": method_io_read_byte,
        "i_insw": method_i_insw,
        "io_read_word": method_io_read_word,
        "i_outsb": method_i_outsb,
        "io_write_byte": method_io_write_byte,
        "i_outsw": method_i_outsw,
        "io_write_word": method_io_write_word,
        "i_movsb": method_i_movsb,
        "i_movsw": method_i_movsw,
        "i_cmpsb": method_i_cmpsb,
        "i_cmpsw": method_i_cmpsw,
        "i_stosb": method_i_stosb,
        "i_stosw": method_i_stosw,
        "i_lodsb": method_i_lodsb,
        "i_lodsw": method_i_lodsw,
        "i_scasb": method_i_scasb,
        "i_scasw": method_i_scasw,
        "do_repc": method_do_repc,
        "do_repne": method_do_repne,
        "do_repe": method_do_repe,
        "i_add_br8": method_i_add_br8,
        "i_add_wr16": method_i_add_wr16,
        "i_add_r8b": method_i_add_r8b,
        "i_add_r16w": method_i_add_r16w,
        "i_add_ald8": method_i_add_ald8,
        "i_add_axd16": method_i_add_axd16,
        "i_push_es": method_i_push_es,
        "i_pop_es": method_i_pop_es,
        "i_or_br8": method_i_or_br8,
        "i_or_wr16": method_i_or_wr16,
        "i_or_r8b": method_i_or_r8b,
        "i_or_r16w": method_i_or_r16w,
        "i_or_ald8": method_i_or_ald8,
        "i_or_axd16": method_i_or_axd16,
        "i_push_cs": method_i_push_cs,
        "i_pre_nec": method_i_pre_nec,
        "i_adc_br8": method_i_adc_br8,
        "i_adc_wr16": method_i_adc_wr16,
        "i_adc_r8b": method_i_adc_r8b,
        "i_adc_r16w": method_i_adc_r16w,
        "i_adc_ald8": method_i_adc_ald8,
        "i_adc_axd16": method_i_adc_axd16,
        "i_push_ss": method_i_push_ss,
        "i_pop_ss": method_i_pop_ss,
        "i_sbb_br8": method_i_sbb_br8,
        "i_sbb_wr16": method_i_sbb_wr16,
        "i_sbb_r8b": method_i_sbb_r8b,
        "i_sbb_r16w": method_i_sbb_r16w,
        "i_sbb_ald8": method_i_sbb_ald8,
        "i_sbb_axd16": method_i_sbb_axd16,
        "i_push_ds": method_i_push_ds,
        "i_pop_ds": method_i_pop_ds,
        "i_and_br8": method_i_and_br8,
        "i_and_wr16": method_i_and_wr16,
        "i_and_r8b": method_i_and_r8b,
        "i_and_r16w": method_i_and_r16w,
        "i_and_ald8": method_i_and_ald8,
        "i_and_axd16": method_i_and_axd16,
        "i_es": method_i_es,
        "i_daa": method_i_daa,
        "i_sub_br8": method_i_sub_br8,
        "i_sub_wr16": method_i_sub_wr16,
        "i_sub_r8b": method_i_sub_r8b,
        "i_sub_r16w": method_i_sub_r16w,
        "i_sub_ald8": method_i_sub_ald8,
        "i_sub_axd16": method_i_sub_axd16,
        "i_cs": method_i_cs,
        "i_das": method_i_das,
        "i_xor_br8": method_i_xor_br8,
        "i_xor_wr16": method_i_xor_wr16,
        "i_xor_r8b": method_i_xor_r8b,
        "i_xor_r16w": method_i_xor_r16w,
        "i_xor_ald8": method_i_xor_ald8,
        "i_xor_axd16": method_i_xor_axd16,
        "i_ss": method_i_ss,
        "i_aaa": method_i_aaa,
        "i_cmp_br8": method_i_cmp_br8,
        "i_cmp_wr16": method_i_cmp_wr16,
        "i_cmp_r8b": method_i_cmp_r8b,
        "i_cmp_r16w": method_i_cmp_r16w,
        "i_cmp_ald8": method_i_cmp_ald8,
        "i_cmp_axd16": method_i_cmp_axd16,
        "i_ds": method_i_ds,
        "i_aas": method_i_aas,
        "i_inc_ax": method_i_inc_ax,
        "i_inc_cx": method_i_inc_cx,
        "i_inc_dx": method_i_inc_dx,
        "i_inc_bx": method_i_inc_bx,
        "i_inc_sp": method_i_inc_sp,
        "i_inc_bp": method_i_inc_bp,
        "i_inc_si": method_i_inc_si,
        "i_inc_di": method_i_inc_di,
        "i_dec_ax": method_i_dec_ax,
        "i_dec_cx": method_i_dec_cx,
        "i_dec_dx": method_i_dec_dx,
        "i_dec_bx": method_i_dec_bx,
        "i_dec_sp": method_i_dec_sp,
        "i_dec_bp": method_i_dec_bp,
        "i_dec_si": method_i_dec_si,
        "i_dec_di": method_i_dec_di,
        "i_push_ax": method_i_push_ax,
        "i_push_cx": method_i_push_cx,
        "i_push_dx": method_i_push_dx,
        "i_push_bx": method_i_push_bx,
        "i_push_sp": method_i_push_sp,
        "i_push_bp": method_i_push_bp,
        "i_push_si": method_i_push_si,
        "i_push_di": method_i_push_di,
        "i_pop_ax": method_i_pop_ax,
        "i_pop_cx": method_i_pop_cx,
        "i_pop_dx": method_i_pop_dx,
        "i_pop_bx": method_i_pop_bx,
        "i_pop_sp": method_i_pop_sp,
        "i_pop_bp": method_i_pop_bp,
        "i_pop_si": method_i_pop_si,
        "i_pop_di": method_i_pop_di,
        "i_pusha": method_i_pusha,
        "i_popa": method_i_popa,
        "i_chkind": method_i_chkind,
        "i_repnc": method_i_repnc,
        "i_repc": method_i_repc,
        "i_push_d16": method_i_push_d16,
        "fetchword": method_fetchword,
        "i_imul_d16": method_i_imul_d16,
        "i_push_d8": method_i_push_d8,
        "i_imul_d8": method_i_imul_d8,
        "i_jo": method_i_jo,
        "i_jno": method_i_jno,
        "i_jc": method_i_jc,
        "i_jnc": method_i_jnc,
        "i_jz": method_i_jz,
        "i_jnz": method_i_jnz,
        "i_jce": method_i_jce,
        "i_jnce": method_i_jnce,
        "i_js": method_i_js,
        "i_jns": method_i_jns,
        "i_jp": method_i_jp,
        "i_jnp": method_i_jnp,
        "i_jl": method_i_jl,
        "i_jnl": method_i_jnl,
        "i_jle": method_i_jle,
        "i_jnle": method_i_jnle,
        "i_80pre": method_i_80pre,
        "i_81pre": method_i_81pre,
        "i_82pre": method_i_82pre,
        "i_83pre": method_i_83pre,
        "i_test_br8": method_i_test_br8,
        "i_test_wr16": method_i_test_wr16,
        "i_xchg_br8": method_i_xchg_br8,
        "i_xchg_wr16": method_i_xchg_wr16,
        "i_mov_br8": method_i_mov_br8,
        "i_mov_wr16": method_i_mov_wr16,
        "i_mov_r8b": method_i_mov_r8b,
        "i_mov_r16w": method_i_mov_r16w,
        "i_mov_wsreg": method_i_mov_wsreg,
        "i_lea": method_i_lea,
        "i_mov_sregw": method_i_mov_sregw,
        "i_popw": method_i_popw,
        "i_nop": method_i_nop,
        "i_xchg_axcx": method_i_xchg_axcx,
        "i_xchg_axdx": method_i_xchg_axdx,
        "i_xchg_axbx": method_i_xchg_axbx,
        "i_xchg_axsp": method_i_xchg_axsp,
        "i_xchg_axbp": method_i_xchg_axbp,
        "i_xchg_axsi": method_i_xchg_axsi,
        "i_xchg_axdi": method_i_xchg_axdi,
        "i_cbw": method_i_cbw,
        "i_cwd": method_i_cwd,
        "i_call_far": method_i_call_far,
        "i_wait": method_i_wait,
        "i_popf": method_i_popf,
        "nec_trap": method_nec_trap,
        "i_sahf": method_i_sahf,
        "i_lahf": method_i_lahf,
        "i_mov_aldisp": method_i_mov_aldisp,
        "i_mov_axdisp": method_i_mov_axdisp,
        "i_mov_dispal": method_i_mov_dispal,
        "i_mov_dispax": method_i_mov_dispax,
        "i_test_ald8": method_i_test_ald8,
        "i_test_axd16": method_i_test_axd16,
        "i_mov_ald8": method_i_mov_ald8,
        "i_mov_cld8": method_i_mov_cld8,
        "i_mov_dld8": method_i_mov_dld8,
        "i_mov_bld8": method_i_mov_bld8,
        "i_mov_ahd8": method_i_mov_ahd8,
        "i_mov_chd8": method_i_mov_chd8,
        "i_mov_dhd8": method_i_mov_dhd8,
        "i_mov_bhd8": method_i_mov_bhd8,
        "i_mov_axd16": method_i_mov_axd16,
        "i_mov_cxd16": method_i_mov_cxd16,
        "i_mov_dxd16": method_i_mov_dxd16,
        "i_mov_bxd16": method_i_mov_bxd16,
        "i_mov_spd16": method_i_mov_spd16,
        "i_mov_bpd16": method_i_mov_bpd16,
        "i_mov_sid16": method_i_mov_sid16,
        "i_mov_did16": method_i_mov_did16,
        "i_rotshft_bd8": method_i_rotshft_bd8,
        "i_rotshft_wd8": method_i_rotshft_wd8,
        "i_ret_d16": method_i_ret_d16,
        "i_ret": method_i_ret,
        "i_les_dw": method_i_les_dw,
        "i_lds_dw": method_i_lds_dw,
        "i_mov_bd8": method_i_mov_bd8,
        "i_mov_wd16": method_i_mov_wd16,
        "i_enter": method_i_enter,
        "i_leave": method_i_leave,
        "i_retf_d16": method_i_retf_d16,
        "i_retf": method_i_retf,
        "i_int3": method_i_int3,
        "i_int": method_i_int,
        "i_into": method_i_into,
        "i_iret": method_i_iret,
        "i_rotshft_b": method_i_rotshft_b,
        "i_rotshft_w": method_i_rotshft_w,
        "i_rotshft_bcl": method_i_rotshft_bcl,
        "i_rotshft_wcl": method_i_rotshft_wcl,
        "i_aam": method_i_aam,
        "i_aad": method_i_aad,
        "i_setalc": method_i_setalc,
        "i_trans": method_i_trans,
        "i_fpo": method_i_fpo,
        "i_loopne": method_i_loopne,
        "i_loope": method_i_loope,
        "i_loop": method_i_loop,
        "i_jcxz": method_i_jcxz,
        "i_inal": method_i_inal,
        "i_inax": method_i_inax,
        "i_outal": method_i_outal,
        "i_outax": method_i_outax,
        "i_call_d16": method_i_call_d16,
        "i_jmp_d16": method_i_jmp_d16,
        "i_jmp_far": method_i_jmp_far,
        "i_jmp_d8": method_i_jmp_d8,
        "i_inaldx": method_i_inaldx,
        "i_inaxdx": method_i_inaxdx,
        "i_outdxal": method_i_outdxal,
        "i_outdxax": method_i_outdxax,
        "i_lock": method_i_lock,
        "i_repne": method_i_repne,
        "i_repe": method_i_repe,
        "i_hlt": method_i_hlt,
        "i_cmc": method_i_cmc,
        "i_f6pre": method_i_f6pre,
        "i_f7pre": method_i_f7pre,
        "i_clc": method_i_clc,
        "i_stc": method_i_stc,
        "i_di": method_i_di,
        "i_ei": method_i_ei,
        "i_cld": method_i_cld,
        "i_std": method_i_std,
        "i_fepre": method_i_fepre,
        "i_ffpre": method_i_ffpre,
        "i_invalid": method_i_invalid,
        "i_nop_80": method_i_nop_80,
        "i_lxib_80": method_i_lxib_80,
        "i_staxb_80": method_i_staxb_80,
        "i_inxb_80": method_i_inxb_80,
        "i_inrb_80": method_i_inrb_80,
        "i_dcrb_80": method_i_dcrb_80,
        "i_mvib_80": method_i_mvib_80,
        "i_rlc_80": method_i_rlc_80,
        "i_dadb_80": method_i_dadb_80,
        "i_ldaxb_80": method_i_ldaxb_80,
        "i_dcxb_80": method_i_dcxb_80,
        "i_inrc_80": method_i_inrc_80,
        "i_dcrc_80": method_i_dcrc_80,
        "i_mvic_80": method_i_mvic_80,
        "i_rrc_80": method_i_rrc_80,
        "i_lxid_80": method_i_lxid_80,
        "i_staxd_80": method_i_staxd_80,
        "i_inxd_80": method_i_inxd_80,
        "i_inrd_80": method_i_inrd_80,
        "i_dcrd_80": method_i_dcrd_80,
        "i_mvid_80": method_i_mvid_80,
        "i_ral_80": method_i_ral_80,
        "i_dadd_80": method_i_dadd_80,
        "i_ldaxd_80": method_i_ldaxd_80,
        "i_dcxd_80": method_i_dcxd_80,
        "i_inre_80": method_i_inre_80,
        "i_dcre_80": method_i_dcre_80,
        "i_mvie_80": method_i_mvie_80,
        "i_rar_80": method_i_rar_80,
        "i_lxih_80": method_i_lxih_80,
        "i_shld_80": method_i_shld_80,
        "i_inxh_80": method_i_inxh_80,
        "i_inrh_80": method_i_inrh_80,
        "i_dcrh_80": method_i_dcrh_80,
        "i_mvih_80": method_i_mvih_80,
        "i_daa_80": method_i_daa_80,
        "i_dadh_80": method_i_dadh_80,
        "i_lhld_80": method_i_lhld_80,
        "i_dcxh_80": method_i_dcxh_80,
        "i_inrl_80": method_i_inrl_80,
        "i_dcrl_80": method_i_dcrl_80,
        "i_mvil_80": method_i_mvil_80,
        "i_cma_80": method_i_cma_80,
        "i_lxis_80": method_i_lxis_80,
        "i_sta_80": method_i_sta_80,
        "i_inxs_80": method_i_inxs_80,
        "i_inrm_80": method_i_inrm_80,
        "i_dcrm_80": method_i_dcrm_80,
        "i_mvim_80": method_i_mvim_80,
        "i_stc_80": method_i_stc_80,
        "i_dads_80": method_i_dads_80,
        "i_lda_80": method_i_lda_80,
        "i_dcxs_80": method_i_dcxs_80,
        "i_inra_80": method_i_inra_80,
        "i_dcra_80": method_i_dcra_80,
        "i_mvia_80": method_i_mvia_80,
        "i_cmc_80": method_i_cmc_80,
        "i_movbb_80": method_i_movbb_80,
        "i_movbc_80": method_i_movbc_80,
        "i_movbd_80": method_i_movbd_80,
        "i_movbe_80": method_i_movbe_80,
        "i_movbh_80": method_i_movbh_80,
        "i_movbl_80": method_i_movbl_80,
        "i_movbm_80": method_i_movbm_80,
        "i_movba_80": method_i_movba_80,
        "i_movcb_80": method_i_movcb_80,
        "i_movcc_80": method_i_movcc_80,
        "i_movcd_80": method_i_movcd_80,
        "i_movce_80": method_i_movce_80,
        "i_movch_80": method_i_movch_80,
        "i_movcl_80": method_i_movcl_80,
        "i_movcm_80": method_i_movcm_80,
        "i_movca_80": method_i_movca_80,
        "i_movdb_80": method_i_movdb_80,
        "i_movdc_80": method_i_movdc_80,
        "i_movdd_80": method_i_movdd_80,
        "i_movde_80": method_i_movde_80,
        "i_movdh_80": method_i_movdh_80,
        "i_movdl_80": method_i_movdl_80,
        "i_movdm_80": method_i_movdm_80,
        "i_movda_80": method_i_movda_80,
        "i_moveb_80": method_i_moveb_80,
        "i_movec_80": method_i_movec_80,
        "i_moved_80": method_i_moved_80,
        "i_movee_80": method_i_movee_80,
        "i_moveh_80": method_i_moveh_80,
        "i_movel_80": method_i_movel_80,
        "i_movem_80": method_i_movem_80,
        "i_movea_80": method_i_movea_80,
        "i_movhb_80": method_i_movhb_80,
        "i_movhc_80": method_i_movhc_80,
        "i_movhd_80": method_i_movhd_80,
        "i_movhe_80": method_i_movhe_80,
        "i_movhh_80": method_i_movhh_80,
        "i_movhl_80": method_i_movhl_80,
        "i_movhm_80": method_i_movhm_80,
        "i_movha_80": method_i_movha_80,
        "i_movlb_80": method_i_movlb_80,
        "i_movlc_80": method_i_movlc_80,
        "i_movld_80": method_i_movld_80,
        "i_movle_80": method_i_movle_80,
        "i_movlh_80": method_i_movlh_80,
        "i_movll_80": method_i_movll_80,
        "i_movlm_80": method_i_movlm_80,
        "i_movla_80": method_i_movla_80,
        "i_movmb_80": method_i_movmb_80,
        "i_movmc_80": method_i_movmc_80,
        "i_movmd_80": method_i_movmd_80,
        "i_movme_80": method_i_movme_80,
        "i_movmh_80": method_i_movmh_80,
        "i_movml_80": method_i_movml_80,
        "i_hlt_80": method_i_hlt_80,
        "i_movma_80": method_i_movma_80,
        "i_movab_80": method_i_movab_80,
        "i_movac_80": method_i_movac_80,
        "i_movad_80": method_i_movad_80,
        "i_movae_80": method_i_movae_80,
        "i_movah_80": method_i_movah_80,
        "i_moval_80": method_i_moval_80,
        "i_movam_80": method_i_movam_80,
        "i_movaa_80": method_i_movaa_80,
        "i_addb_80": method_i_addb_80,
        "i_addc_80": method_i_addc_80,
        "i_addd_80": method_i_addd_80,
        "i_adde_80": method_i_adde_80,
        "i_addh_80": method_i_addh_80,
        "i_addl_80": method_i_addl_80,
        "i_addm_80": method_i_addm_80,
        "i_adda_80": method_i_adda_80,
        "i_adcb_80": method_i_adcb_80,
        "i_adcc_80": method_i_adcc_80,
        "i_adcd_80": method_i_adcd_80,
        "i_adce_80": method_i_adce_80,
        "i_adch_80": method_i_adch_80,
        "i_adcl_80": method_i_adcl_80,
        "i_adcm_80": method_i_adcm_80,
        "i_adca_80": method_i_adca_80,
        "i_subb_80": method_i_subb_80,
        "i_subc_80": method_i_subc_80,
        "i_subd_80": method_i_subd_80,
        "i_sube_80": method_i_sube_80,
        "i_subh_80": method_i_subh_80,
        "i_subl_80": method_i_subl_80,
        "i_subm_80": method_i_subm_80,
        "i_suba_80": method_i_suba_80,
        "i_sbbb_80": method_i_sbbb_80,
        "i_sbbc_80": method_i_sbbc_80,
        "i_sbbd_80": method_i_sbbd_80,
        "i_sbbe_80": method_i_sbbe_80,
        "i_sbbh_80": method_i_sbbh_80,
        "i_sbbl_80": method_i_sbbl_80,
        "i_sbbm_80": method_i_sbbm_80,
        "i_sbba_80": method_i_sbba_80,
        "i_anab_80": method_i_anab_80,
        "i_anac_80": method_i_anac_80,
        "i_anad_80": method_i_anad_80,
        "i_anae_80": method_i_anae_80,
        "i_anah_80": method_i_anah_80,
        "i_anal_80": method_i_anal_80,
        "i_anam_80": method_i_anam_80,
        "i_anaa_80": method_i_anaa_80,
        "i_xrab_80": method_i_xrab_80,
        "i_xrac_80": method_i_xrac_80,
        "i_xrad_80": method_i_xrad_80,
        "i_xrae_80": method_i_xrae_80,
        "i_xrah_80": method_i_xrah_80,
        "i_xral_80": method_i_xral_80,
        "i_xram_80": method_i_xram_80,
        "i_xraa_80": method_i_xraa_80,
        "i_orab_80": method_i_orab_80,
        "i_orac_80": method_i_orac_80,
        "i_orad_80": method_i_orad_80,
        "i_orae_80": method_i_orae_80,
        "i_orah_80": method_i_orah_80,
        "i_oral_80": method_i_oral_80,
        "i_oram_80": method_i_oram_80,
        "i_oraa_80": method_i_oraa_80,
        "i_cmpb_80": method_i_cmpb_80,
        "i_cmpc_80": method_i_cmpc_80,
        "i_cmpd_80": method_i_cmpd_80,
        "i_cmpe_80": method_i_cmpe_80,
        "i_cmph_80": method_i_cmph_80,
        "i_cmpl_80": method_i_cmpl_80,
        "i_cmpm_80": method_i_cmpm_80,
        "i_cmpa_80": method_i_cmpa_80,
        "i_rnz_80": method_i_rnz_80,
        "i_popb_80": method_i_popb_80,
        "i_jnz_80": method_i_jnz_80,
        "i_jmp_80": method_i_jmp_80,
        "i_cnz_80": method_i_cnz_80,
        "i_pushb_80": method_i_pushb_80,
        "i_adi_80": method_i_adi_80,
        "i_rst0_80": method_i_rst0_80,
        "i_rz_80": method_i_rz_80,
        "i_ret_80": method_i_ret_80,
        "i_jz_80": method_i_jz_80,
        "i_cz_80": method_i_cz_80,
        "i_call_80": method_i_call_80,
        "i_aci_80": method_i_aci_80,
        "i_rst1_80": method_i_rst1_80,
        "i_rnc_80": method_i_rnc_80,
        "i_popd_80": method_i_popd_80,
        "i_jnc_80": method_i_jnc_80,
        "i_out_80": method_i_out_80,
        "i_cnc_80": method_i_cnc_80,
        "i_pushd_80": method_i_pushd_80,
        "i_sui_80": method_i_sui_80,
        "i_rst2_80": method_i_rst2_80,
        "i_rc_80": method_i_rc_80,
        "i_jc_80": method_i_jc_80,
        "i_in_80": method_i_in_80,
        "i_cc_80": method_i_cc_80,
        "i_sbi_80": method_i_sbi_80,
        "i_rst3_80": method_i_rst3_80,
        "i_rpo_80": method_i_rpo_80,
        "i_poph_80": method_i_poph_80,
        "i_jpo_80": method_i_jpo_80,
        "i_xthl_80": method_i_xthl_80,
        "i_cpo_80": method_i_cpo_80,
        "i_pushh_80": method_i_pushh_80,
        "i_ani_80": method_i_ani_80,
        "i_rst4_80": method_i_rst4_80,
        "i_rpe_80": method_i_rpe_80,
        "i_pchl_80": method_i_pchl_80,
        "i_jpe_80": method_i_jpe_80,
        "i_xchg_80": method_i_xchg_80,
        "i_cpe_80": method_i_cpe_80,
        "i_calln_80": method_i_calln_80,
        "i_xri_80": method_i_xri_80,
        "i_rst5_80": method_i_rst5_80,
        "i_rp_80": method_i_rp_80,
        "i_popf_80": method_i_popf_80,
        "i_jp_80": method_i_jp_80,
        "i_di_80": method_i_di_80,
        "i_cp_80": method_i_cp_80,
        "i_pushf_80": method_i_pushf_80,
        "i_ori_80": method_i_ori_80,
        "i_rst6_80": method_i_rst6_80,
        "i_rm_80": method_i_rm_80,
        "i_sphl_80": method_i_sphl_80,
        "i_jm_80": method_i_jm_80,
        "i_ei_80": method_i_ei_80,
        "i_cm_80": method_i_cm_80,
        "i_cpi_80": method_i_cpi_80,
        "i_rst7_80": method_i_rst7_80,
        "set_int_line": method_set_int_line,
        "set_nmi_line": method_set_nmi_line,
        "set_poll_line": method_set_poll_line,
        "execute_set_input": method_execute_set_input,
        "device_start": method_device_start,
        "state_import": method_state_import,
        "state_export": method_state_export,
        "execute_run": method_execute_run,
        "external_int": method_external_int,
        "cont_rep": method_cont_rep,
        "do_prefetch": method_do_prefetch,
        "execute_min_cycles": method_execute_min_cycles,
        "execute_max_cycles": method_execute_max_cycles,
        "execute_input_edge_triggered": method_execute_input_edge_triggered,
        "get_mode": method_get_mode,
        "nec_common_device::execute_min_cycles": method_nec_common_device__execute_min_cycles,
        "nec_common_device::execute_max_cycles": method_nec_common_device__execute_max_cycles,
        "nec_common_device::execute_input_edge_triggered": method_nec_common_device__execute_input_edge_triggered,
        "nec_common_device::get_mode": method_nec_common_device__get_mode,
        "nec_common_device::io_read_byte": method_nec_common_device__io_read_byte,
        "nec_common_device::io_read_word": method_nec_common_device__io_read_word,
        "__state_read_0": method___state_read_0,
        "__state_write_0": method___state_write_0,
        "__state_read_1": method___state_read_1,
        "__state_write_1": method___state_write_1,
        "__state_read_2": method___state_read_2,
        "__state_write_2": method___state_write_2,
        "__state_read_3": method___state_read_3,
        "__state_write_3": method___state_write_3,
        "__state_read_4": method___state_read_4,
        "__state_write_4": method___state_write_4,
        "__state_read_5": method___state_read_5,
        "__state_write_5": method___state_write_5,
        "__state_read_6": method___state_read_6,
        "__state_write_6": method___state_write_6,
        "__state_read_7": method___state_read_7,
        "__state_write_7": method___state_write_7,
        "__state_read_8": method___state_read_8,
        "__state_write_8": method___state_write_8,
        "__state_read_9": method___state_read_9,
        "__state_write_9": method___state_write_9,
        "__state_read_10": method___state_read_10,
        "__state_write_10": method___state_write_10,
        "__state_read_11": method___state_read_11,
        "__state_write_11": method___state_write_11,
        "__state_read_12": method___state_read_12,
        "__state_write_12": method___state_write_12,
        "__state_read_13": method___state_read_13,
        "__state_write_13": method___state_write_13,
        "__state_read_14": method___state_read_14,
        "__state_write_14": method___state_write_14,
        "__state_read_15": method___state_read_15,
        "__state_write_15": method___state_write_15,
        "__state_read_16": method___state_read_16,
        "__state_write_16": method___state_write_16,
        "__state_read_17": method___state_read_17,
        "__state_write_17": method___state_write_17,
        "__state_read_18": method___state_read_18,
        "__state_write_18": method___state_write_18,
        "__state_read_19": method___state_read_19,
        "__state_write_19": method___state_write_19,
        "__state_read_20": method___state_read_20,
        "__state_write_20": method___state_write_20,
        "__state_read_21": method___state_read_21,
        "__state_write_21": method___state_write_21,
        "__state_read_22": method___state_read_22,
        "__state_write_22": method___state_write_22,
        "__state_read_23": method___state_read_23,
        "__state_write_23": method___state_write_23,
        "__state_read_24": method___state_read_24,
        "__state_write_24": method___state_write_24,
        "__state_read_25": method___state_read_25,
        "__state_write_25": method___state_write_25,
        "device_start__lambda0": method_device_start__lambda0,
        "device_start__lambda1": method_device_start__lambda1,
        "device_start__lambda2": method_device_start__lambda2
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["NAME", "m_dr8", "save_item", "space", "standard_irq_callback"];
export const device = definition;
export default device;
