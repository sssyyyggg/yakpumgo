--
-- PostgreSQL database dump
--

-- Dumped from database version 15.8
-- Dumped by pg_dump version 15.8

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event DROP CONSTRAINT IF EXISTS fk_temp_event_start_log;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event DROP CONSTRAINT IF EXISTS fk_temp_event_end_log;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event_action DROP CONSTRAINT IF EXISTS fk_temp_action_user;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event_action DROP CONSTRAINT IF EXISTS fk_temp_action_session;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event_action DROP CONSTRAINT IF EXISTS fk_temp_action_event;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.sessions DROP CONSTRAINT IF EXISTS fk_sessions_user;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.fridge_responsibility DROP CONSTRAINT IF EXISTS fk_responsibility_user;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.fridge_responsibility DROP CONSTRAINT IF EXISTS fk_responsibility_check;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.policy_log DROP CONSTRAINT IF EXISTS fk_policy_created_by;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.outbound_history DROP CONSTRAINT IF EXISTS fk_outbound_session;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.outbound_history DROP CONSTRAINT IF EXISTS fk_outbound_item;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.outbound_history DROP CONSTRAINT IF EXISTS fk_outbound_instance;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory DROP CONSTRAINT IF EXISTS fk_inventory_item;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory DROP CONSTRAINT IF EXISTS fk_inventory_instance;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory_check DROP CONSTRAINT IF EXISTS fk_inv_check_user;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory_check DROP CONSTRAINT IF EXISTS fk_inv_check_session;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inbound_history DROP CONSTRAINT IF EXISTS fk_inbound_session;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inbound_history DROP CONSTRAINT IF EXISTS fk_inbound_item;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory_check_line DROP CONSTRAINT IF EXISTS fk_check_line_item;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory_check_line DROP CONSTRAINT IF EXISTS fk_check_line_check;
DROP INDEX IF EXISTS ypg_db_dev.idx_temp_event_start_log_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_temp_event_end_log_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_temp_action_user_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_temp_action_session_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_temp_action_event_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_sessions_user_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_responsibility_user_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_responsibility_check_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_policy_created_by;
DROP INDEX IF EXISTS ypg_db_dev.idx_outbound_session_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_outbound_item_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_outbound_barcode;
DROP INDEX IF EXISTS ypg_db_dev.idx_inventory_item_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_inv_check_user_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_inv_check_session_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_inbound_session_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_inbound_item_id;
DROP INDEX IF EXISTS ypg_db_dev.idx_inbound_barcode;
DROP INDEX IF EXISTS ypg_db_dev.idx_check_line_item_id;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.users DROP CONSTRAINT IF EXISTS pk_users;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_log DROP CONSTRAINT IF EXISTS pk_temperature_log;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event_action DROP CONSTRAINT IF EXISTS pk_temperature_event_action;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.temperature_event DROP CONSTRAINT IF EXISTS pk_temperature_event;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.sessions DROP CONSTRAINT IF EXISTS pk_sessions;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.policy_log DROP CONSTRAINT IF EXISTS pk_policy_log;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.outbound_history DROP CONSTRAINT IF EXISTS pk_outbound_history;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.item_master DROP CONSTRAINT IF EXISTS pk_item_master;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory_check_line DROP CONSTRAINT IF EXISTS pk_inventory_check_line;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory_check DROP CONSTRAINT IF EXISTS pk_inventory_check;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inventory DROP CONSTRAINT IF EXISTS pk_inventory;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.inbound_history DROP CONSTRAINT IF EXISTS pk_inbound_history;
ALTER TABLE IF EXISTS ONLY ypg_db_dev.fridge_responsibility DROP CONSTRAINT IF EXISTS pk_fridge_responsibility;
DROP TABLE IF EXISTS ypg_db_dev.policy_log;
DROP TABLE IF EXISTS ypg_db_dev.sessions;
DROP TABLE IF EXISTS ypg_db_dev.outbound_history;
DROP TABLE IF EXISTS ypg_db_dev.inbound_history;
DROP TABLE IF EXISTS ypg_db_dev.item_master;
DROP TABLE IF EXISTS ypg_db_dev.inventory;
DROP TABLE IF EXISTS ypg_db_dev.users;
DROP TABLE IF EXISTS ypg_db_dev.temperature_log;
DROP TABLE IF EXISTS ypg_db_dev.temperature_event_action;
DROP TABLE IF EXISTS ypg_db_dev.temperature_event;
DROP TABLE IF EXISTS ypg_db_dev.inventory_check_line;
DROP TABLE IF EXISTS ypg_db_dev.inventory_check;
DROP TABLE IF EXISTS ypg_db_dev.fridge_responsibility;
DROP TYPE IF EXISTS ypg_db_dev.user_role_enum;
DROP TYPE IF EXISTS ypg_db_dev.temp_event_type_enum;
DROP TYPE IF EXISTS ypg_db_dev.temp_event_action_type_enum;
DROP TYPE IF EXISTS ypg_db_dev.temp_event_action_status_enum;
DROP TYPE IF EXISTS ypg_db_dev.session_mode_enum;
DROP TYPE IF EXISTS ypg_db_dev.item_unit_enum;
DROP TYPE IF EXISTS ypg_db_dev.item_method_enum;
DROP SCHEMA IF EXISTS ypg_db_dev;
--
-- Name: ypg_db_dev; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA ypg_db_dev;


--
-- Name: item_method_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.item_method_enum AS ENUM (
    'PSYCHOTROPIC',
    'SHADING',
    'FREEZING',
    'NONE'
);


--
-- Name: item_unit_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.item_unit_enum AS ENUM (
    'TABLET',
    'ML',
    'EACH'
);


--
-- Name: session_mode_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.session_mode_enum AS ENUM (
    'INBOUND',
    'OUTBOUND',
    'MANAGE'
);


--
-- Name: temp_event_action_status_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.temp_event_action_status_enum AS ENUM (
    'ONGOING',
    'CONFIRMED',
    'RESOLVED'
);


--
-- Name: temp_event_action_type_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.temp_event_action_type_enum AS ENUM (
    'DOOR',
    'CALL',
    'NO_ACTION'
);


--
-- Name: temp_event_type_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.temp_event_type_enum AS ENUM (
    'TEMP_HIGH',
    'TEMP_LOW'
);


--
-- Name: user_role_enum; Type: TYPE; Schema: ypg_db_dev; Owner: -
--

CREATE TYPE ypg_db_dev.user_role_enum AS ENUM (
    'HEAD_NURSE',
    'NURSE',
    'UNAUTHORIZED'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: fridge_responsibility; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.fridge_responsibility (
    responsibility_id bigint NOT NULL,
    check_id bigint NOT NULL,
    user_id integer NOT NULL,
    started_at timestamp with time zone NOT NULL,
    ended_at timestamp with time zone,
    memo text,
    summary text NOT NULL,
    created_at timestamp with time zone NOT NULL
);


--
-- Name: inventory_check; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.inventory_check (
    check_id bigint NOT NULL,
    session_id uuid NOT NULL,
    user_id integer NOT NULL,
    performed_at timestamp with time zone NOT NULL
);


--
-- Name: inventory_check_line; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.inventory_check_line (
    check_id bigint NOT NULL,
    item_id bigint NOT NULL,
    system_remaining_value integer NOT NULL,
    counted_remaining_value integer NOT NULL
);


--
-- Name: temperature_event; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.temperature_event (
    event_id bigint NOT NULL,
    start_log_id integer NOT NULL,
    end_log_id integer,
    event_type ypg_db_dev.temp_event_type_enum NOT NULL
);


--
-- Name: temperature_event_action; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.temperature_event_action (
    action_id bigint NOT NULL,
    event_id bigint NOT NULL,
    session_id uuid NOT NULL,
    user_id integer NOT NULL,
    action_type ypg_db_dev.temp_event_action_type_enum NOT NULL,
    action_note text,
    action_at timestamp with time zone NOT NULL,
    status ypg_db_dev.temp_event_action_status_enum NOT NULL
);


--
-- Name: temperature_log; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.temperature_log (
    temp_log_id integer NOT NULL,
    temperature numeric NOT NULL,
    recorded_at timestamp with time zone NOT NULL,
    is_abnormal boolean NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.users (
    user_id integer NOT NULL,
    user_name character varying(50) NOT NULL,
    role ypg_db_dev.user_role_enum NOT NULL,
    card_uid character varying(10) NOT NULL
);


--
-- Name: inventory; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.inventory (
    instance_id bigint NOT NULL,
    item_id bigint NOT NULL,
    barcode_id character varying(50) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    is_opened boolean NOT NULL,
    opened_at timestamp with time zone,
    remaining_value numeric(10,3) NOT NULL,
    note character varying(255)
);


--
-- Name: item_master; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.item_master (
    item_id bigint NOT NULL,
    item_name character varying(100) NOT NULL,
    unit ypg_db_dev.item_unit_enum NOT NULL,
    capacity numeric(10,3) NOT NULL,
    is_controlled boolean NOT NULL,
    method ypg_db_dev.item_method_enum[] NOT NULL,
    gtin character varying(100) NOT NULL,
    paos_hours integer
);


--
-- Name: inbound_history; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.inbound_history (
    instance_id bigint NOT NULL,
    session_id uuid NOT NULL,
    item_id bigint NOT NULL,
    created_at timestamp with time zone NOT NULL,
    barcode_id character varying(50) NOT NULL,
    expires_at timestamp with time zone,
    is_opened boolean,
    opened_at timestamp with time zone,
    remaining_value numeric(10,3),
    note character varying(255)
);


--
-- Name: outbound_history; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.outbound_history (
    instance_id bigint NOT NULL,
    session_id uuid NOT NULL,
    item_id bigint NOT NULL,
    created_at timestamp with time zone NOT NULL,
    barcode_id character varying(50) NOT NULL,
    expires_at timestamp with time zone,
    is_opened boolean,
    opened_at timestamp with time zone,
    remaining_value numeric(10,3),
    note character varying(255),
    disposal_reason text,
    disposal_at timestamp with time zone
);


--
-- Name: sessions; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.sessions (
    session_id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id integer NOT NULL,
    mode ypg_db_dev.session_mode_enum NOT NULL,
    started_at timestamp with time zone NOT NULL,
    ended_at timestamp with time zone
);


--
-- Name: policy_log; Type: TABLE; Schema: ypg_db_dev; Owner: -
--

CREATE TABLE ypg_db_dev.policy_log (
    policy_id integer NOT NULL,
    is_active boolean NOT NULL,
    temp_min numeric(4,2) NOT NULL,
    temp_max numeric(4,2) NOT NULL,
    temp_waiting_seconds integer NOT NULL,
    temp_recovery_seconds integer NOT NULL,
    expiry_warn_days integer NOT NULL,
    created_at timestamp with time zone NOT NULL,
    created_by integer NOT NULL
);


--
-- Name: fridge_responsibility_responsibility_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.fridge_responsibility ALTER COLUMN responsibility_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.fridge_responsibility_responsibility_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: inbound_history_instance_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.inbound_history ALTER COLUMN instance_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.inbound_history_instance_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: inventory_check_check_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.inventory_check ALTER COLUMN check_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.inventory_check_check_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: item_master_item_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.item_master ALTER COLUMN item_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.item_master_item_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: policy_log_policy_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.policy_log ALTER COLUMN policy_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.policy_log_policy_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: temperature_event_action_action_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.temperature_event_action ALTER COLUMN action_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.temperature_event_action_action_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: temperature_event_event_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.temperature_event ALTER COLUMN event_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.temperature_event_event_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: temperature_log_temp_log_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.temperature_log ALTER COLUMN temp_log_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.temperature_log_temp_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ypg_db_dev.users ALTER COLUMN user_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME ypg_db_dev.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: fridge_responsibility; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.fridge_responsibility (responsibility_id, check_id, user_id, started_at, ended_at, memo, summary, created_at) FROM stdin;
1	1	1	2026-02-03 08:38:57+00	2026-02-03 08:59:42.549373+00	\N	[테스트]	2026-02-03 08:39:25+00
7	10	3	2026-02-03 08:59:42.549373+00	2026-02-03 09:13:49.559111+00		[담당자 변경] 업무 조정	2026-02-03 08:59:42.549373+00
8	11	1	2026-02-03 09:13:49.559111+00	2026-02-03 09:14:43.453852+00		[담당자 변경] 교대 근무	2026-02-03 09:13:49.559111+00
9	12	2	2026-02-03 09:14:43.453852+00	2026-02-03 09:17:05.185053+00		[담당자 변경] 업무 조정	2026-02-03 09:14:43.453852+00
10	13	1	2026-02-03 09:17:05.185053+00	2026-02-03 12:33:29.88938+00		[담당자 변경] 휴가/외출	2026-02-03 09:17:05.185053+00
11	14	2	2026-02-03 12:33:29.88938+00	2026-02-03 12:38:02.77671+00		[담당자 변경] 교대 근무	2026-02-03 12:33:29.88938+00
12	15	1	2026-02-03 12:38:02.77671+00	2026-02-03 12:38:51.279336+00		[담당자 변경] 교대 근무	2026-02-03 12:38:02.77671+00
13	16	2	2026-02-03 12:38:51.279336+00	2026-02-03 12:40:43.889778+00		[담당자 변경] 교대 근무	2026-02-03 12:38:51.279336+00
14	17	1	2026-02-03 12:40:43.889778+00	2026-02-03 13:22:28.264421+00		[담당자 변경] 휴가/외출	2026-02-03 12:40:43.889778+00
15	18	3	2026-02-03 13:22:28.264421+00	2026-02-04 07:16:46.09273+00	아아 테스트 테스트	[담당자 변경] 휴가/외출	2026-02-03 13:22:28.264421+00
16	19	1	2026-02-04 07:16:46.09273+00	2026-02-04 07:22:33.944711+00		[담당자 변경] 휴가/외출	2026-02-04 07:16:46.09273+00
17	20	2	2026-02-04 07:22:33.944711+00	2026-02-04 07:23:30.252918+00		[담당자 변경] 휴가/외출	2026-02-04 07:22:33.944711+00
18	21	1	2026-02-04 07:23:30.252918+00	2026-02-04 07:27:27.171075+00		[담당자 변경] 휴가/외출	2026-02-04 07:23:30.252918+00
19	22	2	2026-02-04 07:27:27.171075+00	\N		[담당자 변경] 업무 조정	2026-02-04 07:27:27.171075+00
\.


--
-- Data for Name: inbound_history; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.inbound_history (instance_id, session_id, item_id, created_at, barcode_id, expires_at, is_opened, opened_at, remaining_value, note) FROM stdin;
75	1f1b5cc8-76ec-43e8-ad99-e80afc0272ac	10	2026-02-03 10:57:17.40093+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N
76	23d1221c-2e78-4b0d-ad53-788650a4c073	10	2026-02-03 10:59:03.780205+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N
77	23d1221c-2e78-4b0d-ad53-788650a4c073	6	2026-02-03 10:59:03.780205+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
78	9c605084-e831-44b7-a84d-d84a6227add1	10	2026-02-04 00:47:31.489875+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N
79	f9c6582c-bca0-4f13-86ff-e3feedc120ae	10	2026-02-04 01:41:23.668464+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N
80	577d836d-97c2-405c-9d38-295c94707e75	6	2026-02-04 02:00:49.140978+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
81	72a9b4f8-8e6e-461b-9985-9c39eb5b1930	6	2026-02-04 02:02:57.302688+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	
82	c7f869a0-9dbf-44e1-8a98-294eceb4568c	6	2026-02-04 02:03:48.573804+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
83	ddbc5c4e-b7d6-4f68-b559-dc9ffa2b68fe	6	2026-02-04 02:05:25.57357+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
84	97f016fa-b10a-4f5c-ab09-0bc0ca8659b3	10	2026-02-04 04:15:33.622784+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N
85	1fc5ad11-e999-4cf7-96ea-c92b37310542	6	2026-02-04 04:49:34.826043+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	
86	f08ce059-eb5b-4092-b8af-234b804f4f99	6	2026-02-04 05:06:18.992402+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
87	fc2b84ed-c022-49c9-9ed2-da876e4c3dd8	6	2026-02-04 05:11:45.618666+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
88	96307d2c-3ecf-403d-923d-93ff83ab3160	10	2026-02-04 05:30:08.018501+00	(01)8806439030302(17)260303	2026-03-03 00:00:00+00	\N	\N	100.000	[전수조사 조정] 냉장고 존재/DB 없음
89	96307d2c-3ecf-403d-923d-93ff83ab3160	10	2026-02-04 05:30:08.018501+00	(01)8806439030302(17)260211(10)RE7731Q(21)Z684021	2026-02-11 00:00:00+00	\N	\N	100.000	[전수조사 조정] 냉장고 존재/DB 없음
90	9c867065-5743-4eda-9d62-5243087dd0c4	6	2026-02-04 05:32:45.858414+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
97	e60e5a89-b898-4e00-9985-249c6514ca85	8	2026-02-04 05:36:26.308383+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	1.000	\N
98	5e10bf1d-e2df-47f1-be06-fb000e6ab3e0	6	2026-02-04 05:36:50.013348+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
99	b57758bb-040f-4e31-97fc-f881745cf458	5	2026-02-04 05:37:10.779468+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
100	017f5fbe-90d9-4061-997c-529b8d85a87e	8	2026-02-04 05:37:22.465122+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	1.000	\N
101	7eacf3ab-eaeb-45bf-9434-6bf74ee8cb1c	6	2026-02-04 05:37:43.330418+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
102	7eacf3ab-eaeb-45bf-9434-6bf74ee8cb1c	5	2026-02-04 05:37:43.330418+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
103	7eacf3ab-eaeb-45bf-9434-6bf74ee8cb1c	8	2026-02-04 05:37:43.330418+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	1.000	\N
104	21cf419d-e08b-49fc-8819-6a7d37221404	6	2026-02-04 06:09:58.591229+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
105	fa0683bf-6199-4107-8ef6-5dabf9326985	5	2026-02-04 06:30:03.273883+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
106	2f84f87b-c34e-481e-aa47-40a5e8736c38	5	2026-02-04 06:58:21.574849+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 00:00:00+00	\N	\N	100.000	[전수조사 조정] 냉장고 존재/DB 없음
107	8f78a217-977e-4584-bc51-1fcae0cca4ae	5	2026-02-04 06:58:59.777776+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
108	8f78a217-977e-4584-bc51-1fcae0cca4ae	8	2026-02-04 06:58:59.777776+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	1.000	\N
109	8f78a217-977e-4584-bc51-1fcae0cca4ae	6	2026-02-04 06:58:59.777776+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
110	a2810418-3842-44dc-b1cd-4126ca5ca36b	8	2026-02-04 07:01:43.253207+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	1.000	\N
111	a2810418-3842-44dc-b1cd-4126ca5ca36b	5	2026-02-04 07:01:43.253207+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
112	a2810418-3842-44dc-b1cd-4126ca5ca36b	6	2026-02-04 07:01:43.253207+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
113	788b4df9-5634-42e6-88bb-ec0ef17d39aa	6	2026-02-04 07:05:48.208408+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
114	788b4df9-5634-42e6-88bb-ec0ef17d39aa	5	2026-02-04 07:05:48.208408+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
115	788b4df9-5634-42e6-88bb-ec0ef17d39aa	8	2026-02-04 07:05:48.208408+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	1.000	\N
116	16be6771-d43b-4de0-90b8-bfb730e56cf9	6	2026-02-04 07:11:32.341978+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N
117	16be6771-d43b-4de0-90b8-bfb730e56cf9	5	2026-02-04 07:11:32.341978+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N
118	2eb9d419-bfe4-4179-b44b-b05c12255ac6	5	2026-02-04 07:16:45.87563+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 00:00:00+00	\N	\N	100.000	[전수조사 조정] 냉장고 존재/DB 없음
119	2eb9d419-bfe4-4179-b44b-b05c12255ac6	10	2026-02-04 07:16:45.87563+00	(01)8806439030302(17)260303	2026-03-03 00:00:00+00	\N	\N	100.000	[전수조사 조정] 냉장고 존재/DB 없음
120	f98e196a-db89-410c-97f5-a85e8537fc1d	10	2026-02-04 07:28:17.523689+00	(01)8806439030302(17)260211(10)RE7731Q(21)Z684021	2026-02-11 14:59:59+00	\N	\N	1.000	\N
121	06ad250d-5c07-4bff-95fa-d7bde477baf1	8	2026-02-04 07:37:53.543977+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	\N	\N	100.000	
\.


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.inventory (instance_id, item_id, barcode_id, expires_at, is_opened, opened_at, remaining_value, note) FROM stdin;
118	5	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 00:00:00+00	f	\N	75.000	[전수조사 조정] 냉장고 존재/DB 없음
119	10	(01)8806439030302(17)260303	2026-03-03 00:00:00+00	f	\N	50.000	[전수조사 조정] 냉장고 존재/DB 없음
120	10	(01)8806439030302(17)260211(10)RE7731Q(21)Z684021	2026-02-11 14:59:59+00	f	\N	1.000	\N
121	8	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2027-06-18 14:59:59+00	f	\N	100.000	
\.


--
-- Data for Name: inventory_check; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.inventory_check (check_id, session_id, user_id, performed_at) FROM stdin;
1	6a63f0da-8263-4cd2-836f-7501deb4f625	1	2026-02-03 08:38:20+00
10	f1e9f001-68e2-4693-bc0c-17817d6c7a24	1	2026-02-03 08:59:42.549373+00
11	3007342f-f1e8-4bdc-9ced-b58b69edb1a6	1	2026-02-03 09:13:49.559111+00
12	b4a15de3-7987-45b5-9b86-25d2bb84f4e4	3	2026-02-03 09:14:43.453852+00
13	92bab717-9ffe-4495-ad1d-51c702a72fd1	3	2026-02-03 09:17:05.185053+00
14	5b474d46-9cf5-4448-b4c8-d8a6d8a67338	3	2026-02-03 12:33:29.88938+00
15	9b0ed0c7-2e2d-44fb-8cd9-ca17575571e3	3	2026-02-03 12:38:02.77671+00
16	c856a72b-ff6c-4e65-8317-7b79b2b0edd7	3	2026-02-03 12:38:51.279336+00
17	6e8917fa-9e2f-4d79-83d4-c1d20f677fe0	3	2026-02-03 12:40:43.889778+00
18	02a250b8-60df-4aef-9b17-6ab7116832b1	2	2026-02-03 13:22:28.264421+00
19	2eb9d419-bfe4-4179-b44b-b05c12255ac6	1	2026-02-04 07:16:46.09273+00
20	4e41390d-eb4f-449a-afce-d59c8ec8b8e9	1	2026-02-04 07:22:33.944711+00
21	86d4a94a-05fc-473f-92d6-43330c3ec7b7	1	2026-02-04 07:23:30.252918+00
22	d7c32dfb-d092-466b-8073-12f2a2adbf0a	1	2026-02-04 07:27:27.171075+00
\.


--
-- Data for Name: inventory_check_line; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.inventory_check_line (check_id, item_id, system_remaining_value, counted_remaining_value) FROM stdin;
10	10	1	1
11	10	1	1
12	10	1	1
13	10	1	1
14	5	1	1
14	10	1	1
15	5	1	1
15	10	1	1
16	5	1	1
16	10	1	1
17	5	1	1
17	10	1	1
18	5	1	1
18	10	1	1
19	5	1	1
19	10	1	1
20	5	1	1
20	10	1	1
21	5	1	1
21	10	1	1
22	5	1	1
22	10	1	1
\.


--
-- Data for Name: item_master; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.item_master (item_id, item_name, unit, capacity, is_controlled, method, gtin, paos_hours) FROM stdin;
1	미다졸람 주사	ML	5.000	t	{PSYCHOTROPIC}	GTIN-MDZ-0001	72
2	인슐린 펜	EACH	1.000	f	{FREEZING}	GTIN-INS-0001	\N
3	수액 500mL	ML	500.000	f	{NONE}	GTIN-IV-0500	\N
5	휴물린엔주100단위	ML	10.000	t	{SHADING}	8806708004409	672
6	휴물린알주100단위	ML	10.000	t	{SHADING}	8806708004300	672
8	메디톡신주200단위	ML	5.000	f	{NONE}	8806755000201	24
9	류케란정	TABLET	25.000	f	{NONE}	8806261001402	8760
10	알케란정	TABLET	25.000	t	{SHADING}	8806439030302	8760
7	석시콜린주50mg/mL	ML	2.000	f	{NONE}	8806554006800	0
4	아티반주사(1mL)	ML	1.000	t	{SHADING,PSYCHOTROPIC}	8806429011809	0
13	DUMMY_MASTER_MEDI	TABLET	1.000	f	{NONE}	(01)1234258493(27)23420239	\N
\.


--
-- Data for Name: outbound_history; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.outbound_history (instance_id, session_id, item_id, created_at, barcode_id, expires_at, is_opened, opened_at, remaining_value, note, disposal_reason, disposal_at) FROM stdin;
75	a6226c4d-97fc-4c83-ad93-c1426904bc6d	10	2026-02-04 01:40:48.992703+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N	\N	\N
79	5697529e-4621-4b9a-a1f9-1ccb97d066ef	10	2026-02-04 01:41:55.140585+00	(01)8806439030302(17)260303	2026-03-03 14:59:59+00	\N	\N	1.000	\N	\N	\N
80	74e7fb47-12df-4143-b72b-46bc12116a63	6	2026-02-04 02:00:58.710563+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
81	3b1dd26b-4918-46b6-bb54-ec748136db45	6	2026-02-04 02:03:04.573868+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000		\N	\N
82	ef97d991-fa2b-43d1-b483-1d5594ae25e5	6	2026-02-04 02:04:54.70293+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
84	f9d8d2de-a65f-4bc0-9a01-6be000c2cce5	10	2026-02-04 04:48:28.230714+00	(01)8806439030302(17)260303	2026-01-02 14:59:59+00	\N	\N	1.000	\N	\N	\N
85	b4cad7ce-0923-4c1d-b257-1e084665177a	6	2026-02-04 05:02:23.962299+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2025-10-22 14:59:59+00	\N	\N	1.000		유효기한 경과	2026-02-04 14:02:23.93592+00
83	1766aae1-3567-44b6-8c81-7789fb43b836	6	2026-02-04 05:05:39.813424+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2021-10-22 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 14:05:39.809255+00
86	7d3442f7-d1f0-4c45-8727-d8b36b27c785	6	2026-02-04 05:07:01.268055+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	0202-10-22 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 14:07:01.263212+00
101	d602b43b-dba0-4429-b7cd-cbb92268146d	6	2026-02-04 05:38:50.322352+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
102	d602b43b-dba0-4429-b7cd-cbb92268146d	5	2026-02-04 05:38:50.322352+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N	\N	\N
99	67ab9bc1-691e-42b1-b9a9-b8a948209b75	5	2026-02-04 05:49:34.863916+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N	\N	\N
98	67ab9bc1-691e-42b1-b9a9-b8a948209b75	6	2026-02-04 05:49:34.863916+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
90	d00ca460-739c-4bef-8ad7-f45b72005d4f	6	2026-02-04 05:50:15.319917+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
87	f52c8f82-5c6a-46a0-b5a4-56183063ea20	6	2026-02-04 05:50:26.73759+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2025-10-22 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 14:50:26.728748+00
76	f2034aff-55e5-4895-b2c7-566b176dec50	5	2026-02-04 06:50:14.231891+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2026-02-04 02:06:32+00	\N	\N	100.000	\N	\N	\N
105	162a8b90-d976-416f-a993-2ca3df342e69	5	2026-02-04 06:51:15.49743+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2023-01-17 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 15:51:15.478695+00
107	fdbb82eb-b8a2-4c0a-a2d5-37af45a2326e	5	2026-02-04 07:00:05.493871+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2028-01-17 14:59:59+00	\N	\N	1.000	\N	\N	\N
108	f4e1c45e-99c6-4a73-8efd-200cbc4f0a9d	8	2026-02-04 07:01:18.048603+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2025-06-18 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:01:18.024034+00
109	f4e1c45e-99c6-4a73-8efd-200cbc4f0a9d	6	2026-02-04 07:01:18.048603+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2025-10-22 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:01:18.024034+00
112	746ee193-3895-4038-b9af-daf7a0b13ea2	6	2026-02-04 07:02:15.658115+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2025-10-22 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:02:15.637225+00
111	746ee193-3895-4038-b9af-daf7a0b13ea2	5	2026-02-04 07:02:15.658115+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2025-01-17 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:02:15.637225+00
113	b6067e98-2ace-488f-b883-7db466905867	6	2026-02-04 07:06:16.657757+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
115	b6067e98-2ace-488f-b883-7db466905867	8	2026-02-04 07:06:16.658067+00	(01)8806755000201(17)270618(10)SN482B92(21)W88310Q	2025-06-18 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:06:16.640299+00
114	b6067e98-2ace-488f-b883-7db466905867	5	2026-02-04 07:06:16.658067+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2025-01-17 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:06:16.640299+00
116	8031eb46-966f-41b9-ae84-6c9c3c5290f3	6	2026-02-04 07:11:58.865241+00	(01)8806708004300(17)271022(10)KU7731Q(21)902XRT55	2027-10-22 14:59:59+00	\N	\N	1.000	\N	\N	\N
117	8031eb46-966f-41b9-ae84-6c9c3c5290f3	5	2026-02-04 07:11:58.869363+00	(01)8806708004409(17)280117(10)KO2319S(21)EO923E93	2025-01-17 14:59:59+00	\N	\N	1.000	\N	유효기한 경과	2026-02-04 16:11:58.84459+00
\.


--
-- Data for Name: policy_log; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.policy_log (policy_id, is_active, temp_min, temp_max, temp_waiting_seconds, temp_recovery_seconds, expiry_warn_days, created_at, created_by) FROM stdin;
1	f	2.00	8.00	120	300	7	2026-01-26 11:52:29.10155+00	2
5	f	15.00	28.00	0	0	0	2026-02-02 11:48:35.498974+00	2
6	f	12.00	28.00	0	0	0	2026-02-02 11:49:02.584847+00	2
7	f	20.00	28.00	0	0	0	2026-02-02 11:56:27.78035+00	2
8	f	22.00	28.00	0	0	0	2026-02-02 14:37:27.410311+00	2
9	f	1.00	8.00	0	0	0	2026-02-02 23:55:01.889397+00	1
10	f	1.50	8.50	0	0	0	2026-02-03 00:16:58.580831+00	1
11	f	1.80	8.60	0	0	0	2026-02-03 00:17:48.645163+00	1
12	f	20.00	25.00	0	0	0	2026-02-03 00:18:35.195045+00	2
13	f	1.80	8.60	0	0	0	2026-02-03 00:18:52.071329+00	1
14	t	1.80	8.60	0	0	0	2026-02-03 00:27:45.020277+00	1
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.sessions (session_id, user_id, mode, started_at, ended_at) FROM stdin;
9cc6e8e7-794a-4559-a125-e858872b5b7e	1	INBOUND	2026-01-28 11:32:29.10155+00	2026-01-28 11:42:29.10155+00
7aeb42e7-bb0f-4e98-a93f-d456193611d6	1	OUTBOUND	2026-01-28 11:43:29.10155+00	2026-01-28 11:49:29.10155+00
9455d23d-1b7f-4122-adf2-acdc593a6180	2	MANAGE	2026-01-28 10:52:29.10155+00	2026-01-28 11:22:29.10155+00
3fa85f64-5717-4562-b3fc-2c963f66afa6	2	MANAGE	2026-01-31 06:18:07+00	2026-01-31 07:27:44.877+00
6e84d0d9-c8e5-415c-85da-2f7cba0342e9	1	INBOUND	2026-02-02 12:18:58.635294+00	\N
18d1126d-f4bd-42bc-b669-461efcb6c4c3	1	INBOUND	2026-02-01 08:26:34.859134+00	2026-02-01 08:41:38.975752+00
e5879194-611b-4f38-82a2-3be6f2aa233f	1	INBOUND	2026-02-02 12:23:05.294296+00	\N
3a420080-17b0-46c9-813e-583838d5818d	1	OUTBOUND	2026-02-01 08:42:07.447898+00	2026-02-01 08:42:39.606425+00
72addafb-fafd-4dd3-94a8-a14adc38ddc9	1	INBOUND	2026-02-02 12:23:35.074678+00	\N
98134312-d73b-4eb2-a8a3-0e3667922f7c	1	INBOUND	2026-02-01 09:22:12.914949+00	2026-02-01 10:24:46.234845+00
51760b84-5a91-4cc6-a775-65cd6699bcf3	1	INBOUND	2026-02-02 12:26:32.903797+00	\N
196eb105-7b08-49fe-a853-09fa18196143	1	INBOUND	2026-02-01 10:38:32.834275+00	2026-02-01 10:39:07.634848+00
56a32c28-ab7f-4baa-9ed9-cc3ff1d0a6da	1	INBOUND	2026-02-02 23:08:15.913024+00	\N
6a63f0da-8263-4cd2-836f-7501deb4f625	1	MANAGE	2026-02-01 13:25:38.009146+00	2026-02-01 13:39:00.11315+00
f3e93225-565f-4c65-9f5c-5b418dc1bdd0	1	INBOUND	2026-02-02 23:11:47.388369+00	\N
2d76c24b-8c2e-4fef-b70b-12be169fa124	3	MANAGE	2026-02-01 13:46:03.020972+00	2026-02-01 13:46:51.021384+00
6a5cdfd1-21b6-45d9-86e5-d5475968d0d3	3	INBOUND	2026-02-01 15:18:29+00	2026-02-01 15:20:33+00
0898a385-b13d-472f-8ef9-3b1001852e10	1	INBOUND	2026-02-02 23:23:32.264822+00	\N
e0268875-6c61-46a3-bafc-c66eeb2035b4	2	INBOUND	2026-02-01 15:30:33.145001+00	2026-02-01 15:36:22.99904+00
ae68256e-e820-4c2a-b604-b06180d2fafe	1	INBOUND	2026-02-02 23:49:17.743321+00	\N
4e26bc11-ad62-4a03-9c09-2abee3b8c758	2	OUTBOUND	2026-02-01 15:37:11.970311+00	2026-02-01 15:41:26.735706+00
fb5b336d-39ae-438b-a9f9-c62be92e1b5f	1	INBOUND	2026-02-02 23:54:24.532927+00	\N
0d62cda5-fb3c-4b9c-bc65-8d09d12b4a96	2	OUTBOUND	2026-02-01 15:41:34.837881+00	2026-02-01 16:12:33.055645+00
f577c274-16bb-48cc-aacf-7599012c6264	1	INBOUND	2026-02-02 23:54:51.017035+00	\N
9f0455b0-fd0a-4d86-8c27-1ba47d2b78cc	1	INBOUND	2026-02-01 16:12:43.71892+00	2026-02-01 16:14:30.074267+00
b34aaf08-7dbf-4f4e-8659-31fe39bd3950	1	INBOUND	2026-02-02 23:56:03.539913+00	\N
b4cc6967-48e5-403c-924e-6dc1d4d073c3	1	OUTBOUND	2026-02-01 16:14:55.189991+00	2026-02-01 16:16:25.141781+00
f8be6722-0ccc-4e84-a5a3-2da925050f6f	3	MANAGE	2026-02-01 17:55:36+00	2026-02-01 17:57:40+00
9173e2be-e3d1-4160-a250-c91794a94ba2	1	INBOUND	2026-02-02 23:58:51.52727+00	\N
13f652c8-2952-4646-b41a-fbaf53b510fd	2	MANAGE	2026-02-02 01:18:11.525623+00	2026-02-02 01:20:38.810712+00
e18a0254-34d4-4207-8b3a-8792f1b307f0	1	INBOUND	2026-02-02 23:59:26.389354+00	\N
c211b058-3a1f-480a-a82c-622b37477621	3	MANAGE	2026-02-02 01:29:27.007659+00	2026-02-02 01:31:17.224519+00
e80e20c2-0f41-46d9-b96d-e23e31e0f459	1	INBOUND	2026-02-02 23:59:35.502577+00	\N
3dffeb45-de2a-4a3d-9384-5cb94a730ed4	1	INBOUND	2026-02-02 01:57:29.787622+00	2026-02-02 04:47:09.531767+00
f995b83b-5f9a-4942-a8dc-ec9cfac82781	1	INBOUND	2026-02-02 04:51:55.570286+00	2026-02-02 05:28:36.139078+00
252fc212-c78b-4de2-abb7-228949bb606f	1	INBOUND	2026-02-03 00:00:25.75389+00	2026-02-03 00:06:18.325411+00
1347cf88-8cbc-4627-affd-33b3ef1f513b	1	INBOUND	2026-02-02 05:29:07.084653+00	2026-02-02 05:31:38.078594+00
6795e6a3-832b-401e-84b4-4fc508a15e8c	1	INBOUND	2026-02-03 00:08:48.635579+00	\N
39138e5c-9d09-45d5-a6f8-d79c50787908	1	INBOUND	2026-02-02 05:31:54.53393+00	2026-02-02 05:32:50.537469+00
a8840bac-4c34-4405-8189-7b5254eb9778	1	INBOUND	2026-02-03 00:12:20.065+00	\N
df6b010b-b6e5-41cf-a40d-1a0659c1cdc3	1	INBOUND	2026-02-02 05:32:54.440986+00	2026-02-02 05:34:55.931596+00
154f89ce-ed4b-4665-991b-d0f249b102d2	1	INBOUND	2026-02-03 00:13:29.527702+00	\N
2644bb4c-ddb3-4867-8cc2-17610b5464d8	1	INBOUND	2026-02-02 05:35:17.043196+00	2026-02-02 05:38:58.144025+00
c56f02ac-f41f-47aa-a139-33f38c11e1ec	2	INBOUND	2026-02-03 00:29:16.204168+00	\N
d7b325b1-4697-4b56-82a9-8784674ba89a	1	INBOUND	2026-02-02 05:39:49.856661+00	2026-02-02 05:40:25.145881+00
d64ee30f-a500-4831-bcef-4fc6d0897288	2	INBOUND	2026-02-03 01:00:42.054405+00	\N
8d072648-6b3d-4d58-bad8-308c179dfc35	1	INBOUND	2026-02-02 05:41:26.242635+00	2026-02-02 06:23:38.545346+00
85be54ae-439c-4405-bfa9-2b17346cbe1d	2	INBOUND	2026-02-03 01:02:34.266552+00	\N
f913f2ce-8189-4cb7-b9bd-5a38b7feda5b	1	INBOUND	2026-02-02 06:23:44.830567+00	2026-02-02 06:42:27.274685+00
13ca5421-09c4-4b66-a54b-470fc4b395c3	2	INBOUND	2026-02-03 01:16:55.942984+00	\N
919b4937-ebaa-421f-a495-060b22577cc2	1	INBOUND	2026-02-02 06:42:55.044571+00	2026-02-02 06:44:05.531872+00
c088a5b6-6174-4616-8802-de32d8b01092	1	MANAGE	2026-02-02 06:44:09.589595+00	2026-02-02 06:44:36.432155+00
e908c297-4f08-49ef-8d14-b18be7ca9612	1	INBOUND	2026-02-03 01:22:36.92439+00	2026-02-03 01:26:44.348865+00
6b318e57-0c4b-4629-b222-e436412ae11c	1	INBOUND	2026-02-02 06:44:39.873641+00	2026-02-02 06:45:11.084855+00
30af2843-1438-41b2-bfbe-c03b0a5c00a3	1	INBOUND	2026-02-03 01:41:49.032412+00	\N
e80c5e74-a06c-4777-8893-b1613921780c	1	INBOUND	2026-02-02 06:47:21.466602+00	2026-02-02 06:48:28.016388+00
6e3a6df6-225c-4021-a136-fde571ed1389	1	INBOUND	2026-02-03 02:04:13.433802+00	\N
52157b21-ee0d-413e-b37b-e29031f88eb9	3	INBOUND	2026-02-02 06:49:02.856702+00	2026-02-02 06:56:44.860159+00
b01c6ab0-a672-4a56-8f00-7949733d893e	1	INBOUND	2026-02-03 03:14:31.273217+00	\N
c2a09ce2-b4b1-4577-8ab5-8ea2fdee3faf	1	MANAGE	2026-02-02 06:56:57.754933+00	2026-02-02 06:57:14.233+00
5b027f09-c91b-4ba2-9be3-3a1cc118a0c5	1	INBOUND	2026-02-03 03:14:41.593127+00	\N
c5c1acf2-f051-4453-8e7f-85c2d16fd94e	1	INBOUND	2026-02-02 06:57:43.17566+00	2026-02-02 07:01:23.992121+00
e0b75612-51fc-4c2b-aa88-6a15b42d0809	1	INBOUND	2026-02-03 03:16:02.612796+00	\N
da34da25-6c9d-4863-9e31-91cd384d0467	2	INBOUND	2026-02-02 07:01:57.821681+00	2026-02-02 07:07:13.177949+00
02502a92-ae9e-4341-9297-d1f50c353ae5	1	MANAGE	2026-02-02 07:07:18.505087+00	2026-02-02 07:07:30.432+00
b2854117-4152-4323-a240-d51f2c8d623c	1	INBOUND	2026-02-03 03:16:22.30292+00	2026-02-03 03:17:21.892561+00
2d3a3848-c1a5-490f-9d66-2c2d4d1ab9de	1	MANAGE	2026-02-02 07:07:44.3567+00	2026-02-02 07:07:58.827+00
0f637509-ba6d-425a-9d6c-3580e9acc5b1	1	INBOUND	2026-02-03 03:19:13.030388+00	\N
cf02bfb0-1deb-406e-a6cb-a1297392a442	1	INBOUND	2026-02-02 07:17:39.046106+00	2026-02-02 08:06:46.442778+00
c6faa7e0-349f-4227-bff8-ac1e2e0e4b5d	1	MANAGE	2026-02-02 08:06:55.56042+00	2026-02-02 08:07:07.437+00
ae35bd59-6c06-441c-a412-372a36b61856	1	INBOUND	2026-02-03 03:19:14.401197+00	2026-02-03 03:20:11.373686+00
d45f96b6-3511-4eb1-bc70-47445f83c460	1	MANAGE	2026-02-02 08:07:26.372733+00	2026-02-02 08:07:33.967+00
0b663cac-c121-4958-9063-aa1df0da2dc4	1	INBOUND	2026-02-03 03:25:12.054612+00	\N
1e963b51-3467-419e-87d0-bc2de8378d45	1	INBOUND	2026-02-02 08:17:11.045034+00	2026-02-02 08:27:27.886118+00
c1f06aac-199b-47e1-a1e8-e75dfd39ea84	1	MANAGE	2026-02-02 08:27:41.010382+00	2026-02-02 08:27:48.465+00
3df8946b-1b14-464d-9ac5-193d5360deec	1	INBOUND	2026-02-03 03:30:23.091242+00	2026-02-03 03:37:05.931961+00
ff320e98-cbc5-4926-a85d-f00ad51c2380	1	INBOUND	2026-02-02 08:29:25.575646+00	2026-02-02 08:32:07.720629+00
20b8d5aa-f907-4633-aa34-76c67cdcce4f	1	INBOUND	2026-02-03 03:37:21.709619+00	\N
10847e01-790e-45e7-8290-81a65e971fce	1	INBOUND	2026-02-02 08:40:21.922619+00	2026-02-02 08:47:41.091009+00
930fbb9c-d084-4eff-b774-60704a7198e8	1	INBOUND	2026-02-03 03:46:40.286166+00	\N
d3c4bd67-33d5-4110-9e4c-a605f2664b28	1	INBOUND	2026-02-02 08:48:04.75656+00	2026-02-02 08:50:52.386712+00
7a4f2afd-73e9-41a0-b0d8-1e7b7ffba1f1	1	INBOUND	2026-02-03 03:50:20.503031+00	\N
923143e7-5838-4943-984d-a554b43ebab8	1	INBOUND	2026-02-02 08:51:06.269832+00	2026-02-02 09:03:07.454349+00
9182fa65-8d8b-4c89-9ae7-7db8d1f9cb6c	1	INBOUND	2026-02-02 09:03:18.329167+00	2026-02-02 09:06:25.661539+00
c47218f6-76e0-4170-88f8-72eb3047eddd	2	MANAGE	2026-02-03 03:51:07.305367+00	2026-02-03 03:51:18.825341+00
76670700-3804-4edb-a04a-13c862520667	1	MANAGE	2026-02-02 09:06:35.120835+00	2026-02-02 09:06:45.074+00
faca81ed-5e5f-4809-be1b-47b01ba606fc	1	INBOUND	2026-02-03 03:55:00.97521+00	\N
57a10f25-4e03-40c6-aa8e-e40f724f1534	1	MANAGE	2026-02-02 09:06:59.187031+00	2026-02-02 09:07:06.838+00
c7913875-2080-4b1e-9a0a-f127ce87546b	1	MANAGE	2026-02-02 09:07:33.679291+00	2026-02-02 09:07:39.49+00
090a1d0b-2add-431f-a669-a21f45c16a31	1	INBOUND	2026-02-03 03:56:46.631624+00	2026-02-03 03:57:21.076091+00
cb35fef4-1286-423c-9096-9f27ed16d617	1	MANAGE	2026-02-02 09:38:49.153668+00	2026-02-02 09:38:56.671+00
94dbbaaa-1d64-4c49-b289-88f7df469415	1	MANAGE	2026-02-02 09:39:02.863547+00	2026-02-02 09:39:10.223+00
6622db70-cdcf-4b12-b409-e68537c948c7	1	INBOUND	2026-02-03 04:01:00.120015+00	2026-02-03 04:01:33.496407+00
3e815569-ce2a-4c47-b36d-ac06b28514cc	1	MANAGE	2026-02-02 09:39:47.986186+00	2026-02-02 09:39:58.121+00
39afc51a-bd42-478e-b8ca-786a68336852	1	INBOUND	2026-02-03 04:01:59.784958+00	\N
00fe2b68-2a1f-4885-aaac-bcc4066d410a	1	MANAGE	2026-02-02 09:40:01.971237+00	2026-02-02 09:40:09.332+00
d4497d24-0ccf-4a09-acd0-e70c9cc64be9	1	INBOUND	2026-02-02 10:37:02.148466+00	2026-02-02 10:39:45.553817+00
6aaca697-d348-4ac8-9363-73d761c11423	1	INBOUND	2026-02-03 04:07:36.170242+00	2026-02-03 04:08:39.524883+00
24638662-ea4d-4da3-af18-fa55c346e905	1	INBOUND	2026-02-02 10:40:19.330313+00	2026-02-02 10:52:07.855903+00
18f8b509-2610-47c2-aa7e-ac95513b1350	1	INBOUND	2026-02-03 04:11:03.881864+00	\N
44d9f476-e771-47c8-a6f0-877ca3006081	1	MANAGE	2026-02-02 10:52:50.669828+00	2026-02-02 10:57:54.737479+00
3c3f07c4-5fc1-44af-88e9-5764a296aef6	1	INBOUND	2026-02-03 04:11:35.871924+00	\N
c9148efb-fc14-403c-a292-bd3164c3faa7	1	MANAGE	2026-02-02 10:57:59.022321+00	2026-02-02 10:58:06.937986+00
9fe2722e-6321-4182-b888-e20edb6b51c7	1	INBOUND	2026-02-03 04:12:04.807742+00	\N
0d098fb5-74c2-400a-b471-370999698ca6	1	MANAGE	2026-02-02 10:59:06.272038+00	2026-02-02 10:59:13.837376+00
3adce564-a46e-4eb8-9f1f-46bd232c5c57	1	INBOUND	2026-02-03 04:12:46.677049+00	\N
8df2ba98-ac8c-4b0b-853b-4d25baed152c	3	INBOUND	2026-02-02 11:00:39.37887+00	2026-02-02 11:04:50.603774+00
648e3f3d-b634-4885-8f59-7924bcb863dd	3	INBOUND	2026-02-02 11:08:37.305384+00	2026-02-02 11:35:55.254434+00
3f04bdf8-ae0c-40ae-8d79-0109dea5bcde	1	INBOUND	2026-02-03 04:22:49.018363+00	2026-02-03 04:23:06.58746+00
e06144e8-1c85-4ad3-bab8-e3676c7b8f7d	1	INBOUND	2026-02-02 11:36:32.344416+00	2026-02-02 11:42:58.167116+00
51a3f621-1310-49ce-8d56-95714b9708d1	1	INBOUND	2026-02-03 04:23:57.833554+00	\N
d7bb0dad-0a01-451b-be89-2357e99b1374	3	INBOUND	2026-02-02 11:43:47.863345+00	2026-02-02 11:44:42.420064+00
ee625e96-3e9e-45ac-b37b-4fc117d74d19	1	INBOUND	2026-02-03 04:24:38.216997+00	\N
6c07d333-e3c1-44da-9d00-d26e2537ee08	1	INBOUND	2026-02-02 11:51:35.255334+00	\N
9e46a895-22a1-468e-8aa0-1c287d927442	1	INBOUND	2026-02-02 11:51:38.044808+00	2026-02-02 12:03:51.074095+00
97bd2d5e-e5c8-49d7-9b6c-c3afd57808b3	1	INBOUND	2026-02-02 12:04:19.217143+00	\N
86951675-565e-40c0-9ff3-66b7b872c20d	1	INBOUND	2026-02-02 12:11:00.143914+00	\N
be5b26d5-81fb-4dd1-b300-cbef2cb0f761	1	INBOUND	2026-02-02 11:48:50.493932+00	2026-02-02 12:11:18.393787+00
b9565104-8272-4a7a-9aa7-52861e70c475	1	INBOUND	2026-02-02 12:13:13.902906+00	2026-02-02 12:14:00.850158+00
a89a0b93-1857-416c-80da-ce14ad948a23	1	INBOUND	2026-02-03 04:26:42.714794+00	\N
97e0d8f2-4fc2-48d5-9959-810946f51916	1	INBOUND	2026-02-03 04:44:02.917419+00	\N
df37ca7c-e6c5-4e72-a409-97802815ffa4	1	INBOUND	2026-02-03 04:44:46.676837+00	\N
7cce9803-1e1b-4026-8c88-edf0ed622558	1	INBOUND	2026-02-03 04:49:36.648789+00	\N
2b464576-4c15-4272-bb3d-2b455785757c	1	MANAGE	2026-02-03 05:24:17.702126+00	\N
c01d671e-1296-4c73-ad20-d318ac7d4d57	1	INBOUND	2026-02-03 04:53:15.639308+00	\N
7bed992e-4a22-430e-9c8d-0c2ba8536395	1	INBOUND	2026-02-03 04:53:30.331952+00	\N
31b73275-9dec-4842-9c18-a4df44a2aa5c	1	INBOUND	2026-02-03 05:00:37.663805+00	\N
da040ea0-40eb-466b-ac82-a9f1c7f1e2e5	1	INBOUND	2026-02-03 05:04:27.646869+00	\N
ae5279a4-62da-4f23-b5f3-aef88543316c	1	INBOUND	2026-02-03 05:05:18.254033+00	\N
75659d4e-4d09-4a20-b297-638d75f4abd3	1	INBOUND	2026-02-03 05:08:54.666604+00	\N
2717bc94-48be-40ba-8466-453b6a94f58e	1	INBOUND	2026-02-03 05:09:05.333297+00	\N
c0eab2c0-c9f7-4986-a2f2-89d21bd98ed9	1	INBOUND	2026-02-03 05:09:12.641782+00	2026-02-03 05:11:21.887394+00
36cca5d0-9993-464d-85eb-ab3819d6db01	1	INBOUND	2026-02-03 05:12:19.737632+00	2026-02-03 05:14:18.216111+00
8d0fe13f-1efe-44f1-8784-cd30dc101b95	1	INBOUND	2026-02-03 05:15:49.102419+00	\N
e474b3ae-b523-45fa-9929-3cd4f432a891	1	INBOUND	2026-02-03 05:19:48.571947+00	\N
317639f1-9cef-4f76-8756-c90089a6d02d	1	MANAGE	2026-02-03 05:18:48.445153+00	2026-02-03 05:19:02.157216+00
17b1ff1a-dcc1-4915-ae0b-c3ff9028459e	1	INBOUND	2026-02-03 05:22:34.072201+00	\N
1a7fd5d7-d3e9-425d-abe5-ab0311904bf7	3	MANAGE	2026-02-03 05:23:13.922314+00	\N
12f8a546-b5fc-4127-b2ba-5595e2f0cae2	1	INBOUND	2026-02-03 05:23:49.324153+00	\N
5710a033-733a-4cd2-8d92-728b1d0bc584	1	INBOUND	2026-02-03 05:24:08.706807+00	\N
f4ccc1e1-bfcf-488d-af68-8210c5c597ed	1	INBOUND	2026-02-03 05:24:10.32294+00	\N
f86472da-4d64-4ca1-a922-d7977b3168d5	3	INBOUND	2026-02-03 05:25:46.576804+00	\N
a250fc8a-6d7b-4bb8-a579-00cc20a6e973	3	INBOUND	2026-02-03 05:25:52.486896+00	\N
2e0babc4-34c3-41db-bb8e-ccc432612a35	1	INBOUND	2026-02-03 05:26:47.63142+00	2026-02-03 05:28:52.482752+00
d8ce6dd2-329e-4ddd-a11d-b49a65e8d291	3	INBOUND	2026-02-03 05:25:17.620082+00	\N
abbefaf9-6d08-4d21-b8ab-89c30ef2734e	1	INBOUND	2026-02-03 05:29:44.471929+00	\N
e51a4374-9e41-41dc-ba71-fc58ede3ca37	1	MANAGE	2026-02-03 05:29:47.068347+00	\N
f3d6cfec-5bc7-4c9d-b5dd-00b0a61f7f6e	1	MANAGE	2026-02-03 05:31:39.289978+00	\N
5a842d91-43a5-40f5-aa5b-f103c7a1d800	1	INBOUND	2026-02-03 05:32:40.306728+00	\N
38e4a4c0-64d6-419a-8e38-452636f3d051	2	MANAGE	2026-02-03 05:32:41.776761+00	2026-02-03 05:32:58.033383+00
c576726b-cbdd-480e-af56-11a374d0e25f	3	MANAGE	2026-02-03 05:34:31.691301+00	2026-02-03 05:35:58.365764+00
baf09e36-70db-45d6-b8e9-26addaff52e0	1	INBOUND	2026-02-03 05:38:27.766284+00	\N
0a9e9b34-867d-41c7-a224-ee612c9767d6	1	INBOUND	2026-02-03 05:39:08.298488+00	\N
41316c96-0705-4a31-bd69-5db608e946b5	1	INBOUND	2026-02-03 05:41:44.76847+00	\N
58e3ad97-3018-42b2-915f-874c86675330	3	MANAGE	2026-02-03 05:47:34.278829+00	\N
126bd571-e856-4511-8835-31d47047426e	1	INBOUND	2026-02-03 05:53:08.116283+00	\N
764b939b-d90b-454e-868f-3ac5c8ff1ec9	3	MANAGE	2026-02-03 06:29:29.145543+00	\N
8e6f4f8e-61d6-458d-85bf-d24a4641f5e4	3	INBOUND	2026-02-03 06:51:55.820285+00	\N
0f3c721b-1727-431c-b498-39879c4652fd	3	INBOUND	2026-02-03 06:54:38.791822+00	\N
82b52162-8519-4817-826a-cc8858302035	3	MANAGE	2026-02-03 06:55:46.072642+00	\N
296a1a27-340e-412a-ab80-dee0d71696f7	3	MANAGE	2026-02-03 06:56:49.403313+00	\N
c5fdc910-5140-4073-9fb8-8d418c881cf8	3	INBOUND	2026-02-03 06:57:13.877837+00	\N
603f69a0-a862-474a-9fed-db9343633e4e	1	INBOUND	2026-02-03 06:59:40.872626+00	\N
24685ddc-fc8e-446b-9477-5074902f74b3	1	MANAGE	2026-02-03 07:03:06.394557+00	2026-02-03 07:03:15.499816+00
54777ce3-bc62-49de-9d7e-c375e2f7e730	1	INBOUND	2026-02-03 07:03:33.923602+00	\N
6c587d89-4917-4886-bf52-394e50290fbe	1	MANAGE	2026-02-03 07:03:43.671406+00	2026-02-03 07:04:31.025932+00
2127b317-f5f8-498e-a3d5-e3665cac1c00	1	INBOUND	2026-02-03 07:05:51.641598+00	2026-02-03 07:06:58.529638+00
b6bf308f-a09e-4457-8cc1-7f457ee0b520	1	INBOUND	2026-02-03 07:07:00.516998+00	2026-02-03 07:07:57.720975+00
d9a330e2-cbd6-4c21-805a-bfeb365ee022	1	INBOUND	2026-02-03 07:08:37.840935+00	\N
9001e768-a4aa-4265-a9eb-e1c3eeb67b08	1	INBOUND	2026-02-03 07:08:58.454345+00	\N
ad1ed549-af13-4666-acd9-3424845a3886	1	INBOUND	2026-02-03 07:11:10.16674+00	\N
049819a4-ea89-4c0b-abe3-9d8b28f426f1	2	INBOUND	2026-02-03 07:18:36.713291+00	\N
aee089cb-f244-4e07-aa2d-7ced50f06264	1	INBOUND	2026-02-03 07:22:34.812843+00	\N
a6b7003e-9552-4f5e-a83a-96adaf5b9e0f	2	INBOUND	2026-02-03 07:22:51.840821+00	\N
c10c8f1c-06f4-4cef-8713-dfd421186a7e	2	INBOUND	2026-02-03 07:22:57.581829+00	\N
2c1a6441-992f-48f9-b338-2a2709c5e6bc	1	INBOUND	2026-02-03 07:23:06.790462+00	\N
b33cfd52-7c40-43b8-8933-89571f92e4ae	1	INBOUND	2026-02-03 07:23:01.50476+00	2026-02-03 07:23:39.402709+00
f2eaf07e-3c6d-482e-9067-ac66f0e25b0d	2	INBOUND	2026-02-03 07:23:43.742604+00	\N
a22a3a0c-838f-4aa2-859f-6354a9c5f649	1	INBOUND	2026-02-03 07:30:27.267011+00	2026-02-03 07:31:25.170263+00
1e7ea5ec-0b9a-428e-98d3-67c755d29945	1	OUTBOUND	2026-02-03 07:32:03.565983+00	\N
e9a8ffcc-f200-498b-ae4f-33a39e3e46b6	1	INBOUND	2026-02-03 07:32:20.373144+00	2026-02-03 07:33:17.32577+00
8cccb12b-7a86-4cfc-b6d8-26a2ee10a032	2	INBOUND	2026-02-03 07:33:25.651452+00	\N
49fadfac-ce93-46ef-a3f8-3622ce36248b	3	MANAGE	2026-02-03 07:35:12.832666+00	\N
a96389a6-63f9-4450-a370-9da91c3d0097	3	MANAGE	2026-02-03 07:35:56.20083+00	\N
2b362213-68ed-4fad-8161-404f1319ad57	3	MANAGE	2026-02-03 07:36:57.764036+00	\N
66df48a4-8637-47f5-8368-a9aadb269991	1	OUTBOUND	2026-02-03 07:38:34.77801+00	\N
57d700e5-ed47-4f82-9adc-5e84ef76cb58	1	OUTBOUND	2026-02-03 07:39:48.082487+00	\N
f5725b18-cbfb-448d-aed4-0f86ff37f1d4	1	INBOUND	2026-02-03 07:44:00.722078+00	2026-02-03 07:44:12.035348+00
b8fe1332-ecd4-4e88-a804-962dadf09b8d	1	INBOUND	2026-02-03 07:44:12.411275+00	\N
f850f059-bda2-4e52-b326-0630381e21d4	3	MANAGE	2026-02-03 07:44:30.772973+00	\N
91aa3804-9abb-48f2-8feb-dfac1c43b6e1	1	INBOUND	2026-02-03 07:44:57.509495+00	\N
f58ed208-87ea-4e43-8aab-fd7e05a4a9e1	1	OUTBOUND	2026-02-03 07:45:05.85658+00	\N
1872a07e-1895-441e-80dc-7c9717bbfc98	1	OUTBOUND	2026-02-03 07:45:22.529041+00	\N
804cd599-0dfc-46bd-bf58-530ee926cc9a	3	MANAGE	2026-02-03 07:46:03.320951+00	\N
e4ded1f6-c6b0-4b30-a660-adaf082a0015	3	INBOUND	2026-02-03 07:46:17.678257+00	\N
41359baa-5e87-4ec5-bbae-521c95e3bbe7	3	MANAGE	2026-02-03 07:46:57.81721+00	\N
81c6004e-3017-44f1-a1a0-640a190ac968	1	OUTBOUND	2026-02-03 07:48:48.440245+00	\N
e4bd97de-2eab-43f7-a49c-662b59f8de90	3	MANAGE	2026-02-03 07:49:32.918405+00	\N
f72804d9-fa25-4022-9f6a-0c43cbca99a7	1	OUTBOUND	2026-02-03 07:49:33.946277+00	\N
2e9e0b3b-0d9c-40b9-a842-f7906236d4c0	3	INBOUND	2026-02-03 07:49:56.936742+00	\N
5c4e47a1-15b3-4124-b7da-9d8e6bd93804	1	OUTBOUND	2026-02-03 07:50:07.930527+00	\N
a1678195-5d5d-4540-877f-851b4a44dd41	3	MANAGE	2026-02-03 07:50:57.552922+00	\N
fe947f05-5f12-4d4b-81fb-cb7a7786c787	3	INBOUND	2026-02-03 07:51:28.876621+00	\N
5cea8769-bed0-4cba-ba4a-3e337c57a1aa	1	OUTBOUND	2026-02-03 07:51:41.462544+00	\N
e5da173e-243d-4bc5-87b1-0de5c251c49a	3	MANAGE	2026-02-03 07:51:41.555165+00	\N
f537b123-bd33-4b90-bfae-3fa75488531d	1	INBOUND	2026-02-03 07:54:00.243561+00	\N
4d613555-44c5-41de-8cbd-e1e5752855c1	3	INBOUND	2026-02-03 07:54:54.535191+00	\N
36b76e45-53ea-4cad-8d3d-9cbc493aba2c	3	MANAGE	2026-02-03 08:01:00.91816+00	\N
04109d1c-3536-4002-aebf-ff1dfcd1e98d	1	OUTBOUND	2026-02-03 08:03:44.390808+00	\N
bf84497a-8f49-471a-bc52-6813c58f7c2f	1	OUTBOUND	2026-02-03 08:04:11.682783+00	\N
65d3aeec-f844-44ac-9ff0-186fe17e6092	3	MANAGE	2026-02-03 08:06:00.232051+00	\N
e1c50f85-6387-4d83-a5b3-40e354c35f13	3	MANAGE	2026-02-03 08:08:52.641715+00	\N
a38eb651-76c8-4215-8055-130d2bbcba88	1	OUTBOUND	2026-02-03 08:10:17.60902+00	\N
f6c8e08d-f2a1-4562-95a5-8426a8ee5ddb	3	MANAGE	2026-02-03 08:10:58.372281+00	\N
b1581de8-947b-4c0e-ad3e-7b77f3aef0ab	1	OUTBOUND	2026-02-03 08:12:24.974791+00	\N
665a7338-1a1b-4574-84a7-73e6dbce4177	1	OUTBOUND	2026-02-03 08:12:52.973027+00	\N
7d37a511-0f2c-4ce0-9b9f-0f9de4cf2e74	1	OUTBOUND	2026-02-03 08:14:31.19179+00	\N
31b17084-2e97-49c0-b238-e0c501816b9f	1	OUTBOUND	2026-02-03 08:14:43.514491+00	\N
b2aa9faf-9970-4b9c-9536-e4e0ee3d92ca	1	OUTBOUND	2026-02-03 08:14:57.691961+00	\N
c6e9b24c-8dda-47d0-9cc7-8205feb8acd8	1	OUTBOUND	2026-02-03 08:15:04.374637+00	\N
d5f38793-302e-402c-878d-55605cb949c5	1	OUTBOUND	2026-02-03 08:16:21.742609+00	\N
cabab35e-c4d0-4234-b2a6-9ad12f47878b	1	INBOUND	2026-02-03 08:18:06.359226+00	\N
bbc4e398-4cb1-41ca-9693-0a2c48953143	1	OUTBOUND	2026-02-03 08:18:17.017923+00	\N
9995dcaa-2671-4b6d-a177-a2bded3a3af1	1	INBOUND	2026-02-03 08:18:45.779133+00	\N
098021b4-c371-438d-b443-fa9367916dee	3	INBOUND	2026-02-03 08:19:36.051864+00	\N
8f88e4ef-7ce1-4d91-98c5-e58451ef3ef8	3	MANAGE	2026-02-03 08:20:26.967835+00	\N
50a830bf-a76a-4810-a07d-1b970109afde	1	INBOUND	2026-02-03 08:21:38.810696+00	\N
b39fcc8b-1f5c-4197-b2be-96c1d5e5c3c2	1	INBOUND	2026-02-03 08:21:48.814579+00	\N
0760d0aa-1edb-4bef-b67d-618f1cfb25ed	1	INBOUND	2026-02-03 08:21:25.220415+00	2026-02-03 08:21:55.649298+00
2f750ec2-475b-4305-a976-c61da85b2f92	1	INBOUND	2026-02-03 08:22:26.833072+00	2026-02-03 08:22:45.07583+00
ab0b4d1a-1a3f-4e56-ba54-f21761cb6d2d	1	INBOUND	2026-02-03 08:22:48.529495+00	\N
9ae195ef-6a77-48d3-9021-12f54678f2bd	1	INBOUND	2026-02-03 08:23:04.575226+00	\N
4f4960de-ba22-4152-8e41-24018bddf808	1	INBOUND	2026-02-03 08:22:58.341984+00	2026-02-03 08:23:51.437571+00
a4c542bb-bd15-4a40-a31d-81363383e560	3	MANAGE	2026-02-03 08:23:51.888781+00	\N
23b06bc6-6b84-468f-89d8-5d6349970f3f	1	INBOUND	2026-02-03 08:24:11.704903+00	2026-02-03 08:24:30.013957+00
25c8dc8a-163d-4f8b-a739-5fed2471684b	1	OUTBOUND	2026-02-03 08:24:42.655825+00	\N
bbd29da7-21a0-4ae8-bc14-13fcbd89af68	1	OUTBOUND	2026-02-03 08:24:49.157419+00	\N
f9e2f9d8-049f-4e67-ac84-c7cfec7b3027	1	INBOUND	2026-02-03 08:25:11.81579+00	\N
974ba0fb-01ab-407d-8288-853b9c5d878d	1	INBOUND	2026-02-03 08:25:31.509929+00	\N
8053bc72-b13b-45fe-a6f5-efab87c0ebfd	1	OUTBOUND	2026-02-03 08:25:34.678064+00	\N
e920612e-8a4e-4b07-834b-335962066f2e	1	INBOUND	2026-02-03 08:26:41.816367+00	\N
c8a325c8-0be5-4fb9-8e33-82b3bb33bcb6	1	OUTBOUND	2026-02-03 08:26:44.350942+00	\N
f85b9784-c4f5-47c6-97c0-7427fa0e25c1	3	MANAGE	2026-02-03 08:27:00.763664+00	\N
eb7ed538-8bf5-4ede-b506-ecc92f8fc491	1	INBOUND	2026-02-03 08:27:56.090027+00	\N
ab9e3b0d-924d-4297-baed-b094f9eac309	1	INBOUND	2026-02-03 08:28:42.804403+00	\N
e1afe2f7-4b63-4bad-8f35-ce02350b5b29	1	INBOUND	2026-02-03 08:29:34.305217+00	\N
1439509c-68a2-4988-be0b-feebb4b9890f	1	INBOUND	2026-02-03 08:30:07.447543+00	\N
f7a6d43d-ee1b-4541-8fca-57d1e9e434af	1	INBOUND	2026-02-03 08:30:08.480651+00	2026-02-03 08:30:20.001996+00
d2aa84d7-a93e-468f-affe-611a49ceb25a	3	MANAGE	2026-02-03 08:30:40.772544+00	\N
9bdb857c-8027-4674-a217-f8f340dc2c14	1	OUTBOUND	2026-02-03 08:31:26.033747+00	\N
7d652aa3-7b3a-431f-ad76-03280ba434b1	1	OUTBOUND	2026-02-03 08:31:42.423264+00	\N
f686a0be-633d-4d83-a13b-8354ffaf9314	1	OUTBOUND	2026-02-03 08:33:20.733008+00	\N
2c0f0601-96ca-434d-bb48-feb31b9a50d9	1	OUTBOUND	2026-02-03 08:34:20.790577+00	\N
e93d827d-409a-431f-9730-8fa3c87c3a3e	3	MANAGE	2026-02-03 08:35:20.761363+00	\N
12ea9cbf-9c55-4145-a20f-01d06a540a88	1	INBOUND	2026-02-03 08:35:26.82321+00	2026-02-03 08:35:43.962184+00
2a0523fc-b73e-40f2-94d6-f34c52a0d6da	1	OUTBOUND	2026-02-03 08:36:11.279946+00	\N
8b204ab4-dc6c-435a-9d23-47f463158ee7	3	MANAGE	2026-02-03 08:36:30.586021+00	\N
320694b1-c646-437d-8fdb-ed7a06836d76	1	OUTBOUND	2026-02-03 08:36:36.51209+00	\N
2b0d9ea5-07f9-4de4-9b67-4c182b702bb3	1	INBOUND	2026-02-03 08:36:24.898898+00	2026-02-03 08:36:41.842818+00
4a99a2e2-cf23-468a-b82c-7d5cc8089aa0	1	INBOUND	2026-02-03 08:37:58.613365+00	2026-02-03 08:38:15.054202+00
db93c4c4-a006-405c-a79d-f5aec51f9383	1	INBOUND	2026-02-03 08:39:30.081884+00	\N
ad5ee40d-a591-4351-81a5-63484ac2126b	2	MANAGE	2026-02-03 08:39:51.224327+00	\N
597721e3-c582-4ef7-99e6-9f48d2d5695c	2	MANAGE	2026-02-03 08:40:25.55149+00	\N
32c7c04e-0946-4cf3-be68-de2b754d9e8e	1	OUTBOUND	2026-02-03 08:40:33.561987+00	\N
928d6a3f-5cd2-43bd-887a-b752b3b291de	1	INBOUND	2026-02-03 08:40:42.830512+00	\N
57e575eb-c4df-479a-b897-35796edd94e1	1	INBOUND	2026-02-03 08:40:47.828078+00	\N
4e1b19e9-6545-434b-a211-e2158e8c09f3	1	INBOUND	2026-02-03 08:41:12.877199+00	\N
5b6d27a7-b929-49d9-a64b-f46fdaa0d0d3	1	OUTBOUND	2026-02-03 08:44:12.742855+00	\N
6ae6217d-5a16-43f4-bc02-0ef2223b57c0	1	OUTBOUND	2026-02-03 08:45:47.259323+00	\N
eefdeab1-a307-447f-8f5a-a4168d638034	1	OUTBOUND	2026-02-03 08:45:54.25308+00	\N
c284a059-12af-4dc6-a4e9-65115e9c1f5c	1	INBOUND	2026-02-03 08:46:30.072754+00	\N
e27fbf24-3eaa-49bc-8d60-9e615dc05895	1	INBOUND	2026-02-03 08:47:36.824209+00	\N
c7c4184b-1445-441e-a809-64aee46182e9	1	OUTBOUND	2026-02-03 08:48:13.697059+00	\N
3dd1f37d-3101-484f-9687-87a106873eca	1	INBOUND	2026-02-03 08:49:06.541758+00	2026-02-03 08:49:12.948618+00
1d43e5a8-d735-4bfa-a840-7170b694a608	1	OUTBOUND	2026-02-03 08:50:37.471664+00	\N
e3685c17-2f3f-4793-b8c1-4635d2317c74	1	OUTBOUND	2026-02-03 08:51:33.732185+00	\N
cd04bf1b-17f3-4b2d-b273-86929c5ff6a2	3	MANAGE	2026-02-03 08:55:22.199063+00	\N
639bc70f-2df1-4492-8e15-27906e808212	3	MANAGE	2026-02-03 08:55:48.857252+00	\N
f1e9f001-68e2-4693-bc0c-17817d6c7a24	1	MANAGE	2026-02-03 08:59:20.786089+00	2026-02-03 08:59:42.549373+00
d209baff-7a50-4892-8923-2f40097bf3dc	1	MANAGE	2026-02-03 09:05:21.506062+00	\N
3244c3f8-f5b8-451d-80c5-106b986138e0	1	MANAGE	2026-02-03 09:13:04.519684+00	\N
3007342f-f1e8-4bdc-9ced-b58b69edb1a6	1	MANAGE	2026-02-03 09:13:22.678301+00	2026-02-03 09:13:49.559111+00
b4a15de3-7987-45b5-9b86-25d2bb84f4e4	3	MANAGE	2026-02-03 09:14:16.565854+00	2026-02-03 09:14:43.453852+00
92bab717-9ffe-4495-ad1d-51c702a72fd1	3	MANAGE	2026-02-03 09:16:32.110898+00	2026-02-03 09:17:05.185053+00
bf1b1c83-a805-42a0-818b-268995d605ff	1	INBOUND	2026-02-03 10:06:08.815775+00	\N
cb27ee47-95dc-4a2f-8de5-ae10fc42dfb7	1	INBOUND	2026-02-03 10:08:30.56518+00	\N
9d7287dd-cc47-4eb8-90bd-71883ebf0a4e	1	INBOUND	2026-02-03 10:09:45.415603+00	\N
2c7aaed5-8dfc-451b-b440-fb1a0d45a9e7	1	INBOUND	2026-02-03 10:11:29.220858+00	\N
3987da6e-59ea-403a-afae-d7d9d573cd72	3	INBOUND	2026-02-03 10:12:53.88809+00	\N
44b80e8b-5100-4f11-bff4-07664123fea9	3	INBOUND	2026-02-03 10:12:57.460389+00	2026-02-03 10:15:25.487433+00
c3db20d9-64cc-4a70-a5fb-ca7081e5a068	2	MANAGE	2026-02-03 10:21:42.898048+00	2026-02-03 10:22:02.76492+00
c9c972b0-7e0c-473d-986a-580bd2e50265	3	INBOUND	2026-02-03 10:46:02.898526+00	\N
3670bd1a-e8cd-4882-98ad-51823f3da66f	1	OUTBOUND	2026-02-03 10:49:38.030932+00	\N
28462e35-c5ef-4eff-991a-88a23507b5df	1	INBOUND	2026-02-03 10:50:15.798307+00	\N
baabb924-dbed-43e1-ad2c-48e1c246b533	1	OUTBOUND	2026-02-03 10:53:41.719542+00	\N
19a86d39-7fac-4c08-8679-d088b9828d05	3	INBOUND	2026-02-03 10:54:01.525283+00	\N
f49aa21d-6912-4efe-b2e7-0dd88e475a95	1	OUTBOUND	2026-02-03 10:55:11.652227+00	\N
1f1b5cc8-76ec-43e8-ad99-e80afc0272ac	1	INBOUND	2026-02-03 10:55:14.310874+00	2026-02-03 10:57:17.491243+00
1009521a-9bf1-4e91-b95c-1f1e683ed1af	1	OUTBOUND	2026-02-03 10:57:31.395613+00	\N
1f6abfe5-a50a-4782-a38f-af627dba7bf6	1	OUTBOUND	2026-02-03 10:57:54.654415+00	\N
23d1221c-2e78-4b0d-ad53-788650a4c073	3	INBOUND	2026-02-03 10:58:43.799851+00	2026-02-03 10:59:03.799736+00
fb2f3a08-b050-4d3a-abc0-104af1f0ee4e	1	OUTBOUND	2026-02-03 11:47:23.191904+00	\N
129e1e46-b44a-4a66-a375-2554fd8afe01	1	OUTBOUND	2026-02-03 11:49:08.7416+00	\N
43c2840b-a2b9-4ee3-b169-87507640cfb2	1	OUTBOUND	2026-02-03 11:55:44.478061+00	\N
30c38157-1f2a-4027-9cb6-007cc8dea803	1	OUTBOUND	2026-02-03 11:57:03.811546+00	\N
34c82bcc-5cc1-4344-b78b-f575841c4b42	1	OUTBOUND	2026-02-03 11:57:24.695359+00	\N
a4417199-f605-49e2-b9ed-17a05c2f4a24	1	OUTBOUND	2026-02-03 12:00:11.723021+00	\N
70fc61e3-84ed-40cd-ae30-19b422fcd065	1	OUTBOUND	2026-02-03 12:00:25.540857+00	\N
504b5bb8-9cfd-4172-8497-fd06652417db	1	OUTBOUND	2026-02-03 12:00:28.745009+00	\N
13fd9eb7-cc8f-494e-99b4-451490d5fb36	1	INBOUND	2026-02-03 12:00:39.774833+00	\N
219bd29f-5f9f-4eac-b6ce-b2718cef2d8a	1	OUTBOUND	2026-02-03 12:00:45.308792+00	\N
7efff296-3366-4841-a8ed-a92c549c7ef4	1	OUTBOUND	2026-02-03 12:01:07.182357+00	\N
c6719e2f-008f-4ca2-8c4b-2eb6663aaf24	1	INBOUND	2026-02-03 12:01:20.500321+00	\N
ddf2ecf1-91a0-4c1f-9335-29385872b48d	1	INBOUND	2026-02-03 12:02:39.073059+00	\N
f01b42d6-2f6b-48ce-be62-46c43a876c3d	1	OUTBOUND	2026-02-03 12:03:06.228208+00	\N
b9ae162d-d093-4199-b450-0f2db0774354	1	OUTBOUND	2026-02-03 12:09:40.805263+00	\N
6abdf112-e090-4aa2-b8b3-9d57a9e63c9f	1	OUTBOUND	2026-02-03 12:10:29.590391+00	\N
176b85b6-b257-4457-a1c1-87e69458bf14	1	OUTBOUND	2026-02-03 12:10:33.22445+00	\N
98566158-7cf2-4201-9190-040c7d20602a	1	OUTBOUND	2026-02-03 12:10:36.30319+00	\N
7c8414dd-1cba-4162-8079-bcdb6889adb4	1	INBOUND	2026-02-03 12:10:42.927703+00	\N
7785b099-752a-4212-bbf2-cf1e9fb6eac2	1	INBOUND	2026-02-03 12:10:44.839855+00	\N
4bacb0b9-52be-48f7-b614-bb84716f33a8	1	OUTBOUND	2026-02-03 12:10:47.474799+00	\N
cf466193-c3f0-4dea-81a6-97636d1cef96	1	OUTBOUND	2026-02-03 12:13:14.62634+00	\N
19bd8d3d-6eba-4c5c-ad00-6d782143ca02	1	OUTBOUND	2026-02-03 12:18:15.805255+00	\N
8bde506f-218a-4a1e-8835-fb9e5f7dcb75	1	OUTBOUND	2026-02-03 12:18:25.060536+00	\N
8fb2e785-3d25-4ec4-a913-b5ce8f875e90	1	OUTBOUND	2026-02-03 12:20:16.814731+00	\N
f8ecfd23-7f8d-446f-a620-75dabfe1c9cb	1	OUTBOUND	2026-02-03 12:20:26.143339+00	\N
ea02782f-b4db-499f-89fd-63c93ce5b194	3	MANAGE	2026-02-03 12:30:14.282904+00	\N
5e23beef-d0ab-4d4f-aeee-8db3f572eacf	3	MANAGE	2026-02-03 12:31:23.165577+00	\N
5b474d46-9cf5-4448-b4c8-d8a6d8a67338	3	MANAGE	2026-02-03 12:32:43.166811+00	2026-02-03 12:33:29.88938+00
9b0ed0c7-2e2d-44fb-8cd9-ca17575571e3	3	MANAGE	2026-02-03 12:37:22.587933+00	2026-02-03 12:38:02.77671+00
c856a72b-ff6c-4e65-8317-7b79b2b0edd7	3	MANAGE	2026-02-03 12:38:16.512962+00	2026-02-03 12:38:51.279336+00
6e8917fa-9e2f-4d79-83d4-c1d20f677fe0	3	MANAGE	2026-02-03 12:39:38.487543+00	2026-02-03 12:40:43.889778+00
d5cc7992-505d-4634-918f-cc851d8ccf0d	3	MANAGE	2026-02-03 13:19:49.387127+00	\N
02a250b8-60df-4aef-9b17-6ab7116832b1	2	MANAGE	2026-02-03 13:22:01.754148+00	2026-02-03 13:22:28.264421+00
ba9a67a2-1333-477f-bede-274c9dba1fd2	2	MANAGE	2026-02-03 13:22:41.270752+00	\N
8e7a6833-dbae-4427-8a62-7030c32beac8	2	MANAGE	2026-02-03 13:22:59.835559+00	\N
378418d8-4642-4873-89a8-bc14e5f7d1c3	2	INBOUND	2026-02-03 13:24:24.185123+00	\N
15227768-00f8-49a2-be67-fe73aad26e67	2	MANAGE	2026-02-03 13:30:28.401375+00	\N
c9b39dd5-7390-4207-a9b9-bc1639acc5ec	2	MANAGE	2026-02-03 13:32:30.051292+00	\N
9514c509-932f-4d24-88ac-f7d8bb520326	2	INBOUND	2026-02-03 13:32:44.36955+00	\N
15d2dfea-909b-45fe-8423-3cd6b29bf087	2	MANAGE	2026-02-03 13:32:56.991839+00	\N
5e5bb40b-4672-41a8-9f44-0a6d7524c667	2	MANAGE	2026-02-03 13:39:47.815238+00	\N
deac6f6c-7089-4039-99be-196a12d7b8ff	1	MANAGE	2026-02-03 14:03:41.430365+00	\N
e47d86fd-7215-4803-a1cc-d8370e892053	3	MANAGE	2026-02-04 00:11:10.633513+00	\N
63a1942d-94e2-4245-9bd3-01538349b0af	3	OUTBOUND	2026-02-04 00:34:27.562025+00	\N
1d649159-b887-478e-aa95-4c3142d3bc38	1	MANAGE	2026-02-04 00:38:05.350777+00	\N
90f46789-4f93-432a-8a22-014bb33f59a1	1	MANAGE	2026-02-04 00:38:16.89892+00	\N
d810689c-d839-4a0b-9650-4bf4a43715a4	3	OUTBOUND	2026-02-04 00:39:26.543029+00	\N
4d545dd8-c056-4638-a916-c5a4bbc73527	3	OUTBOUND	2026-02-04 00:43:42.447326+00	\N
31dea1eb-2391-467e-9a43-ba7e6c4362ea	1	MANAGE	2026-02-04 00:44:43.558204+00	\N
3baccd7f-4570-4c49-853b-26212bdcb50b	3	OUTBOUND	2026-02-04 00:45:55.621403+00	\N
9c605084-e831-44b7-a84d-d84a6227add1	3	INBOUND	2026-02-04 00:47:18.057253+00	2026-02-04 00:47:31.585476+00
36490c12-3b56-4cf1-a3bf-ce9866d30243	1	MANAGE	2026-02-04 00:54:45.638405+00	2026-02-04 00:54:59.128687+00
6036f04c-402a-4711-ac74-7b91ee1b1339	3	OUTBOUND	2026-02-04 00:58:28.823418+00	\N
55ca79c0-dd13-4acd-a8a5-f9501b7d431d	3	OUTBOUND	2026-02-04 01:07:23.705625+00	\N
9cecacea-e085-4273-9fa9-10177b277526	3	OUTBOUND	2026-02-04 01:20:30.451132+00	\N
e070b678-edbe-4a61-895f-1dcb42b863ca	3	OUTBOUND	2026-02-04 01:21:08.199255+00	\N
792dfaac-5455-47a4-ba56-6c210d31c0e4	3	OUTBOUND	2026-02-04 01:22:15.354069+00	\N
88a8cc4a-5d39-4b8f-bc71-832cde157545	3	OUTBOUND	2026-02-04 01:26:23.397514+00	\N
02b9f974-424d-4927-90e5-a26ce566da8d	3	OUTBOUND	2026-02-04 01:26:45.21419+00	\N
7f913326-8158-46f1-b45d-c46449ce8917	3	MANAGE	2026-02-04 01:30:12.774379+00	\N
22ed4f5c-f15a-40fd-a8af-6f5656c145a8	3	MANAGE	2026-02-04 01:30:28.490014+00	\N
2e6e4c10-261c-478f-af06-ce90bc8d6200	1	OUTBOUND	2026-02-04 01:34:46.42333+00	\N
a2d513f8-c594-4582-9008-3ab9914f7a63	1	OUTBOUND	2026-02-04 01:37:34.377117+00	\N
a6226c4d-97fc-4c83-ad93-c1426904bc6d	1	OUTBOUND	2026-02-04 01:40:36.29282+00	\N
f9c6582c-bca0-4f13-86ff-e3feedc120ae	1	INBOUND	2026-02-04 01:41:13.719394+00	2026-02-04 01:41:23.761998+00
5697529e-4621-4b9a-a1f9-1ccb97d066ef	1	OUTBOUND	2026-02-04 01:41:35.214562+00	\N
2faca944-5957-441f-a35b-86f3a4d113f7	1	MANAGE	2026-02-04 01:57:04.811415+00	2026-02-04 01:57:17.16514+00
577d836d-97c2-405c-9d38-295c94707e75	3	INBOUND	2026-02-04 02:00:39.985375+00	2026-02-04 02:00:49.162747+00
74e7fb47-12df-4143-b72b-46bc12116a63	3	OUTBOUND	2026-02-04 02:00:50.788248+00	\N
9fbd3239-dd11-46bd-bbaf-3e0214aaddb5	3	OUTBOUND	2026-02-04 02:01:25.423488+00	\N
72a9b4f8-8e6e-461b-9985-9c39eb5b1930	3	INBOUND	2026-02-04 02:02:38.769758+00	2026-02-04 02:02:57.321948+00
3b1dd26b-4918-46b6-bb54-ec748136db45	3	OUTBOUND	2026-02-04 02:02:59.058408+00	\N
1c8f82bd-e9d7-4dff-aeae-1dd719745662	3	INBOUND	2026-02-04 02:03:23.258042+00	\N
1c97fc11-9c7c-428b-988e-87d3b839e41b	1	INBOUND	2026-02-04 02:03:29.329029+00	\N
c7f869a0-9dbf-44e1-8a98-294eceb4568c	1	INBOUND	2026-02-04 02:03:35.491094+00	2026-02-04 02:03:48.593882+00
c843dfd3-9b65-4977-bd1b-b125f0dff922	1	INBOUND	2026-02-04 02:04:35.688176+00	\N
ef97d991-fa2b-43d1-b483-1d5594ae25e5	1	OUTBOUND	2026-02-04 02:04:39.619727+00	\N
74138fe8-724d-410b-aec5-9c69b774f857	1	OUTBOUND	2026-02-04 02:05:06.731353+00	\N
ddbc5c4e-b7d6-4f68-b559-dc9ffa2b68fe	1	INBOUND	2026-02-04 02:05:12.299956+00	2026-02-04 02:05:25.592057+00
64e3c8bd-c818-4d72-8f10-6aac119d6099	1	OUTBOUND	2026-02-04 02:05:31.029936+00	\N
97622d75-5cdc-4d19-a605-737fc6230c51	1	INBOUND	2026-02-04 02:05:40.287075+00	\N
20781156-3292-429c-81c1-846fbb753251	1	OUTBOUND	2026-02-04 02:06:50.408873+00	\N
db89c1a2-e465-499f-853a-ef1ea7c6e61e	1	OUTBOUND	2026-02-04 02:34:33.785372+00	\N
d5e287fc-92c7-4926-af35-a4d30b2c40b1	1	MANAGE	2026-02-04 02:34:57.782511+00	\N
908b9525-20d2-44d2-9f6c-54d86a88b389	1	MANAGE	2026-02-04 02:36:23.978242+00	\N
cbd6add1-37a6-47cd-bf10-a984756412e7	1	MANAGE	2026-02-04 02:44:13.771765+00	\N
55b92122-7e71-4478-9871-e7c17ffc609c	2	OUTBOUND	2026-02-04 02:57:38.667666+00	\N
dab1ed4a-3cc8-40db-a65c-5bbc4e4f12b0	2	INBOUND	2026-02-04 02:57:55.17137+00	\N
31a2c79b-0624-40e7-857a-759da924e371	2	MANAGE	2026-02-04 02:58:01.683755+00	2026-02-04 02:58:13.857131+00
5e6eab3d-3ba4-4730-86ca-c0439469cd35	2	OUTBOUND	2026-02-04 03:19:10.664951+00	\N
c2c51117-cefc-4dc0-bfdd-877226763238	2	OUTBOUND	2026-02-04 03:21:25.18002+00	\N
17ef51d2-65ee-4cf2-bc89-f7c1bfe324b8	2	OUTBOUND	2026-02-04 03:21:36.071248+00	\N
07f4c417-6ae8-4d12-88c0-e5da4ade5069	2	INBOUND	2026-02-04 03:22:43.113717+00	\N
1012f738-f299-40b3-b1ea-d0a628819711	3	INBOUND	2026-02-04 03:37:31.129225+00	\N
00d07dd8-6853-48db-865e-75113099b2f2	3	INBOUND	2026-02-04 03:37:58.575039+00	\N
362ec51f-9c52-43fa-898c-84424fc1176f	3	INBOUND	2026-02-04 03:39:38.055216+00	\N
8b79010e-d0ee-4336-813e-c33580cf8f96	3	INBOUND	2026-02-04 03:40:11.961267+00	\N
65e07199-0f13-4080-aa09-964ec419b5e0	3	OUTBOUND	2026-02-04 03:49:21.960343+00	\N
b70dec48-1428-46e9-bf05-eea1c39c324d	3	INBOUND	2026-02-04 03:49:23.646147+00	\N
b3fec215-fc40-4c55-ab4f-f04ec2819642	3	INBOUND	2026-02-04 03:52:43.890791+00	\N
775d2f06-0aed-4d34-860e-02c40f2b278b	3	OUTBOUND	2026-02-04 03:54:06.359812+00	\N
ed3dee51-3a44-4c8d-b591-f6ff53d47674	2	MANAGE	2026-02-04 03:56:51.648267+00	\N
29d7d22f-8bbf-401b-83d6-61781cdc7013	2	MANAGE	2026-02-04 03:59:30.526648+00	\N
32e5445f-40fd-41dc-9055-95bdbfb64dff	2	MANAGE	2026-02-04 04:03:03.454686+00	\N
bf52aa44-b175-4a7e-b4c8-e937535ac99f	3	OUTBOUND	2026-02-04 04:03:20.576298+00	\N
28c36ebb-5ef0-4646-a436-4d0b63f4b3a8	2	MANAGE	2026-02-04 04:07:17.569274+00	\N
5f7dea18-52a9-4b18-b2a5-92f560b5c678	2	MANAGE	2026-02-04 04:10:04.738834+00	\N
61ce911e-3e09-4cfa-aa2e-69198c90e3b6	3	OUTBOUND	2026-02-04 04:10:41.566745+00	\N
fbc26bd8-815e-4a9e-a651-f7e2655364ce	2	MANAGE	2026-02-04 04:11:15.100308+00	\N
3b14bdae-9bf7-4932-832e-8d20ec7eaef3	2	MANAGE	2026-02-04 04:13:33.789366+00	\N
a2f019e2-5365-4501-b270-3368e641a59b	3	OUTBOUND	2026-02-04 04:15:10.759622+00	\N
3ef2f751-635f-47d0-b608-a8e00819af8b	2	MANAGE	2026-02-04 04:15:19.667906+00	\N
97f016fa-b10a-4f5c-ab09-0bc0ca8659b3	3	INBOUND	2026-02-04 04:15:27.449388+00	2026-02-04 04:15:33.704535+00
9c2811c7-4bee-4cb0-9470-569ca7af6f2e	3	OUTBOUND	2026-02-04 04:15:43.825721+00	\N
9bb4631f-87fb-488c-8067-0d645f5b866e	3	OUTBOUND	2026-02-04 04:16:22.516632+00	\N
bdfdb9a1-3fa0-407c-a809-2558b56012a1	3	OUTBOUND	2026-02-04 04:16:32.474812+00	\N
29137358-da15-4e66-af99-0634d7b10118	3	OUTBOUND	2026-02-04 04:17:17.306358+00	\N
3b65f5cc-9dfd-4e4b-8b4d-31b88dcfe0a5	3	OUTBOUND	2026-02-04 04:17:31.177317+00	\N
ca2fa4de-53e9-4bbf-a9eb-54ffb3408f9e	3	OUTBOUND	2026-02-04 04:17:44.185562+00	\N
91e27470-c289-4023-b699-c19b099c257c	3	OUTBOUND	2026-02-04 04:17:52.794657+00	\N
8f4cc2eb-ebda-4c0c-b4be-f0a66c0ebf08	3	OUTBOUND	2026-02-04 04:18:06.042162+00	\N
57d85a58-a339-4192-b145-4308a9172a79	3	OUTBOUND	2026-02-04 04:19:45.581637+00	\N
42280a7a-5606-4830-9f13-d300947b5eb6	3	OUTBOUND	2026-02-04 04:19:54.450367+00	\N
43ff0dd2-00d8-4685-84e8-3226e8f12eb5	3	OUTBOUND	2026-02-04 04:19:58.503639+00	\N
78cda9bf-7331-4d33-adc5-87172727f116	2	MANAGE	2026-02-04 04:20:05.425809+00	\N
1451fc89-68e4-48dc-91e0-d93ef9e0ead0	3	INBOUND	2026-02-04 04:20:29.474857+00	\N
b1ee9749-02f5-476e-bac2-bf4fc7cda168	2	MANAGE	2026-02-04 04:22:03.261287+00	\N
b0ec8129-6196-49c0-9a89-c26a8d50e96a	3	OUTBOUND	2026-02-04 04:23:56.157318+00	\N
92769567-1087-4f68-8cba-3bfbe19311c0	2	MANAGE	2026-02-04 04:24:14.924629+00	\N
468220b3-9876-426e-89c8-692b1687a0ac	3	OUTBOUND	2026-02-04 04:25:15.571654+00	\N
a318e74e-f550-4959-80b0-07d67ab8bb8b	3	OUTBOUND	2026-02-04 04:25:25.703069+00	\N
2ce2f151-43cd-4964-883f-5e34fb757855	3	OUTBOUND	2026-02-04 04:27:08.670741+00	\N
eb3c8285-b6a9-4eee-84ba-dd12a28f556e	3	OUTBOUND	2026-02-04 04:27:31.53407+00	\N
383c5c40-c9ee-4d21-b069-8ddae9b14562	2	MANAGE	2026-02-04 04:28:31.253723+00	\N
92991ca6-0bcd-44d8-a5ae-fc5d81c7c7d2	2	MANAGE	2026-02-04 04:29:29.388359+00	\N
6fa53882-34e6-435b-bbb6-aa24de2b1c19	3	OUTBOUND	2026-02-04 04:29:37.268716+00	\N
08933f6d-cb8e-4d28-adda-7996a66e75c5	3	OUTBOUND	2026-02-04 04:29:49.631361+00	\N
b18bc626-4f32-496c-b82e-4c20d26ed09f	3	OUTBOUND	2026-02-04 04:30:09.984189+00	\N
b25021e3-dcd3-46c7-b7d5-b7d77ba924ee	3	OUTBOUND	2026-02-04 04:30:38.932155+00	\N
a11b3d6c-4a6c-4b4c-9944-e3dc3d46c75a	3	OUTBOUND	2026-02-04 04:31:25.711586+00	\N
9ffeb151-498d-4abb-afa6-12ba8cae829a	3	OUTBOUND	2026-02-04 04:32:57.548741+00	\N
6683bfa9-5a29-4058-a73d-4d46fae92a8b	2	MANAGE	2026-02-04 04:35:28.180679+00	\N
183eaa28-96e4-4e92-83ed-c55dc6b9fff7	2	MANAGE	2026-02-04 04:36:20.683231+00	\N
9eddbff7-4687-414f-b4bf-6688a1dfffc7	3	OUTBOUND	2026-02-04 04:37:21.302182+00	\N
61617c1f-b145-4d8c-8e94-5ec83c8f5cd1	3	OUTBOUND	2026-02-04 04:38:06.932189+00	\N
675ad03a-71e7-4667-a048-7a78565d28e8	3	OUTBOUND	2026-02-04 04:39:52.400939+00	\N
f69b4125-b84e-4e67-adab-586069bc4605	2	MANAGE	2026-02-04 04:39:52.670756+00	\N
224ad10d-1d3e-43e6-9033-d286094a44ad	2	MANAGE	2026-02-04 04:39:55.586793+00	\N
9d64e3b1-0b3a-41ce-a7dd-18f36f6970bf	2	MANAGE	2026-02-04 04:45:52.019813+00	\N
f9d8d2de-a65f-4bc0-9a01-6be000c2cce5	3	OUTBOUND	2026-02-04 04:48:05.065124+00	\N
1a73cb1c-ba17-4b14-88d5-76452dd6861f	3	OUTBOUND	2026-02-04 04:48:59.870751+00	\N
6067e1c6-d539-4af3-b9d6-f7871f0b3892	3	INBOUND	2026-02-04 04:49:05.495858+00	\N
1fc5ad11-e999-4cf7-96ea-c92b37310542	3	INBOUND	2026-02-04 04:49:25.831693+00	2026-02-04 04:49:34.915589+00
f0930bc3-da7f-4c93-800c-9a97412c94ee	3	OUTBOUND	2026-02-04 04:49:36.760717+00	\N
6d25ae00-5c9c-44b7-a2fd-3e0917481d36	2	MANAGE	2026-02-04 04:54:25.384115+00	\N
f321ed0f-1959-4520-873f-0e94fde74ccb	2	MANAGE	2026-02-04 04:55:08.242624+00	\N
e8b1f278-36af-4504-b221-82133597471e	1	MANAGE	2026-02-04 04:58:37.739774+00	\N
3c00df4a-7857-450b-894b-c72feeed083d	1	MANAGE	2026-02-04 04:58:57.658119+00	\N
b4cad7ce-0923-4c1d-b257-1e084665177a	3	OUTBOUND	2026-02-04 05:01:27.29658+00	\N
1766aae1-3567-44b6-8c81-7789fb43b836	3	OUTBOUND	2026-02-04 05:05:23.363353+00	\N
8209ae1b-510e-4eb7-beb0-61c624cf3875	3	OUTBOUND	2026-02-04 05:05:44.084815+00	\N
580d5ce6-cfe9-45c4-8f6a-ef03a824afd4	3	OUTBOUND	2026-02-04 05:05:58.516157+00	\N
f08ce059-eb5b-4092-b8af-234b804f4f99	3	INBOUND	2026-02-04 05:06:13.512391+00	2026-02-04 05:06:19.145969+00
7d3442f7-d1f0-4c45-8727-d8b36b27c785	3	OUTBOUND	2026-02-04 05:06:27.143144+00	\N
713f7739-84fa-4ad3-b71b-3cadaf4c96fa	2	MANAGE	2026-02-04 05:09:11.216872+00	\N
fc2b84ed-c022-49c9-9ed2-da876e4c3dd8	3	INBOUND	2026-02-04 05:11:37.637255+00	2026-02-04 05:11:45.694583+00
41608095-3de8-4609-9605-5c3df06e0ae9	3	OUTBOUND	2026-02-04 05:11:47.525063+00	\N
94718db1-649c-48cd-b335-1dd1f22a40e8	2	MANAGE	2026-02-04 05:12:54.015452+00	\N
647bc6d4-8f07-490d-bf79-5ae781c1dd4b	2	MANAGE	2026-02-04 05:15:22.050137+00	\N
d3bcc1cf-4164-490e-87ec-12bc816eb177	2	MANAGE	2026-02-04 05:16:53.618154+00	\N
f4c535a4-d340-4320-b7e1-0e34fe30076f	2	MANAGE	2026-02-04 05:18:34.677725+00	\N
5c7fd960-019a-48d7-b0fe-e8ac8da4e8af	2	INBOUND	2026-02-04 05:21:11.811179+00	\N
345d01f3-a895-42dc-af27-1842da971674	2	MANAGE	2026-02-04 05:23:40.314491+00	\N
e0219272-91d6-4a7a-9149-bf476a17345a	1	MANAGE	2026-02-04 05:26:07.601993+00	\N
d1b6fbd7-2de2-43b7-932d-aa0d696e1118	3	OUTBOUND	2026-02-04 05:29:17.609318+00	\N
96307d2c-3ecf-403d-923d-93ff83ab3160	2	MANAGE	2026-02-04 05:29:32.342682+00	\N
57d8a818-7134-4fea-9df9-3f9e496347a0	3	OUTBOUND	2026-02-04 05:30:12.858614+00	\N
a8725e9f-98f8-4782-93a8-80c65beb7fbf	3	INBOUND	2026-02-04 05:30:19.028868+00	\N
9c867065-5743-4eda-9d62-5243087dd0c4	3	INBOUND	2026-02-04 05:31:27.763938+00	2026-02-04 05:32:45.937492+00
e785ee99-f842-4b5e-9982-e572c324875d	1	MANAGE	2026-02-04 05:34:09.178989+00	\N
e60e5a89-b898-4e00-9985-249c6514ca85	3	INBOUND	2026-02-04 05:32:50.725645+00	2026-02-04 05:36:26.392545+00
5e10bf1d-e2df-47f1-be06-fb000e6ab3e0	3	INBOUND	2026-02-04 05:36:32.169025+00	2026-02-04 05:36:50.086712+00
aa7fd90d-b1f2-4cb5-a1e9-b16e90ae12a5	3	INBOUND	2026-02-04 05:36:53.615868+00	\N
b57758bb-040f-4e31-97fc-f881745cf458	3	INBOUND	2026-02-04 05:37:06.005812+00	2026-02-04 05:37:10.855208+00
017f5fbe-90d9-4061-997c-529b8d85a87e	3	INBOUND	2026-02-04 05:37:16.891824+00	2026-02-04 05:37:22.542278+00
7eacf3ab-eaeb-45bf-9434-6bf74ee8cb1c	3	INBOUND	2026-02-04 05:37:25.111867+00	2026-02-04 05:37:43.467746+00
d602b43b-dba0-4429-b7cd-cbb92268146d	3	OUTBOUND	2026-02-04 05:37:50.454175+00	\N
0f5dbd4a-8bd6-4c58-aca6-77310db1bc47	2	MANAGE	2026-02-04 05:42:18.943053+00	\N
e029ce70-1b9b-4371-9b27-16fd954827af	2	MANAGE	2026-02-04 05:42:49.224245+00	\N
031a4cea-53cf-4f1b-93df-32a7a3e87217	2	MANAGE	2026-02-04 05:46:06.134848+00	\N
67ab9bc1-691e-42b1-b9a9-b8a948209b75	3	OUTBOUND	2026-02-04 05:48:20.651594+00	\N
d00ca460-739c-4bef-8ad7-f45b72005d4f	3	OUTBOUND	2026-02-04 05:50:05.912205+00	\N
f52c8f82-5c6a-46a0-b5a4-56183063ea20	3	OUTBOUND	2026-02-04 05:50:21.241229+00	\N
33c4ef3b-c6e0-4390-a947-a493a680a718	3	OUTBOUND	2026-02-04 05:50:28.390531+00	\N
3575849b-40f9-4cb6-a06c-f5bbd7ae8184	3	INBOUND	2026-02-04 05:50:31.862203+00	\N
ad9b9aca-7793-46b3-a86a-3e6002cf4e3b	2	MANAGE	2026-02-04 05:52:27.224464+00	\N
cb5fd8a9-fc5c-41ba-8560-2cdf75f95e1f	2	MANAGE	2026-02-04 05:54:54.474452+00	\N
e0cccc47-0b7b-45c7-8fa6-650ab9024bf3	1	OUTBOUND	2026-02-04 05:55:50.010961+00	\N
6d805834-854d-4726-a6f4-0cf86adc1840	1	INBOUND	2026-02-04 05:55:54.321819+00	\N
b7c6bd34-b059-4235-92cf-4ce18d2194c2	2	MANAGE	2026-02-04 05:57:58.637994+00	\N
75cc3787-e71b-4b0c-b68e-3f6c61dadd2e	2	MANAGE	2026-02-04 06:01:16.740044+00	\N
07b69252-0874-4347-b7a5-ec8627f5f102	1	OUTBOUND	2026-02-04 06:03:49.152481+00	\N
acde5c6d-817b-4917-8324-0d2681fb2c4f	1	INBOUND	2026-02-04 06:05:54.475281+00	\N
44871ac3-b573-4ca6-a0e4-dc168309f106	1	OUTBOUND	2026-02-04 06:08:05.236764+00	\N
467f8d09-11e0-474c-90d7-5fdfbd198064	1	OUTBOUND	2026-02-04 06:08:38.789518+00	\N
4b515f86-1ec9-402a-8681-ebb060ca81c5	2	MANAGE	2026-02-04 06:09:18.266325+00	\N
9d223457-dc14-4520-955d-f7f43cf3871f	2	MANAGE	2026-02-04 06:09:52.39756+00	\N
21cf419d-e08b-49fc-8819-6a7d37221404	1	INBOUND	2026-02-04 06:09:50.858756+00	2026-02-04 06:09:58.67047+00
f6a2aa7d-80d3-4cf6-889d-e1cf43cf3111	1	OUTBOUND	2026-02-04 06:10:00.479316+00	\N
4db83cfe-5d55-40cc-b7f3-0e4057745626	1	INBOUND	2026-02-04 06:10:24.112922+00	\N
ce847932-16f7-4110-8012-3ad5b71272cb	1	OUTBOUND	2026-02-04 06:12:19.529688+00	\N
dd79229a-64f1-4a71-9be5-e23439337891	1	OUTBOUND	2026-02-04 06:15:28.961134+00	\N
454e8da3-360f-4138-af7a-024049b95a82	2	MANAGE	2026-02-04 06:20:08.268967+00	\N
f0d62645-b369-4204-8ba1-81ba0ce5f4bd	1	OUTBOUND	2026-02-04 06:20:56.620858+00	\N
8a1d0a74-ca56-4a28-a10a-7aea557a42e4	2	MANAGE	2026-02-04 06:23:14.605302+00	\N
d428b373-c0b8-4344-8604-659ca50d29d0	2	MANAGE	2026-02-04 06:25:02.63696+00	\N
3e02fdbd-ed5d-454b-af26-32f205fac0f9	1	OUTBOUND	2026-02-04 06:27:48.259508+00	\N
7b0b9f8e-cb8c-4fa2-a337-1b3b0c7995fa	1	OUTBOUND	2026-02-04 06:29:45.145171+00	\N
fa0683bf-6199-4107-8ef6-5dabf9326985	1	INBOUND	2026-02-04 06:29:57.360307+00	2026-02-04 06:30:03.437723+00
1a2772c6-1abc-414f-818d-d5ac013582e5	1	OUTBOUND	2026-02-04 06:30:04.879546+00	\N
0dea1220-0946-4236-8f56-e6081fbe3a61	2	MANAGE	2026-02-04 06:33:31.715601+00	\N
e4db3f7a-aa78-45ae-b02b-ef4b0bea1e01	1	OUTBOUND	2026-02-04 06:33:46.657485+00	\N
8aac492f-8841-4e78-b0db-a9230cfa1ad5	2	MANAGE	2026-02-04 06:34:03.716698+00	\N
f9e00f9c-6034-42b1-b381-fa9ed13dd6d4	1	OUTBOUND	2026-02-04 06:36:49.066675+00	\N
75ed0bb1-57ee-4d76-a2dd-836856963b8b	2	MANAGE	2026-02-04 06:37:18.066453+00	\N
f6d3fd48-1f25-4b13-81d8-9864d477a2e2	1	OUTBOUND	2026-02-04 06:37:21.485286+00	\N
4efe44ed-6f9c-4c1a-a576-9c6236640aab	2	MANAGE	2026-02-04 06:38:08.931848+00	\N
c09b155a-9350-428e-b24a-876007b9e930	2	MANAGE	2026-02-04 06:38:20.8458+00	\N
2a9d1c8f-e0e8-4a30-8d1e-a76396307305	1	OUTBOUND	2026-02-04 06:39:18.287574+00	\N
fd5cd4b7-afb0-4186-be8d-9ead68f5dd9c	1	OUTBOUND	2026-02-04 06:43:07.268165+00	\N
31bd91ad-5db4-409f-a47f-8a71beb1c689	1	INBOUND	2026-02-04 06:44:54.963244+00	\N
e374dc62-14b1-4071-9971-1f40ceef94c2	1	OUTBOUND	2026-02-04 06:45:03.076497+00	\N
9f9f9c5b-7a5f-4bbb-af2b-6ad28c93e7b5	1	OUTBOUND	2026-02-04 06:48:57.63381+00	\N
89c9ed73-041b-4021-9d93-8d787f5f6b65	1	OUTBOUND	2026-02-04 06:49:51.901116+00	\N
f2034aff-55e5-4895-b2c7-566b176dec50	1	OUTBOUND	2026-02-04 06:50:00.312171+00	\N
162a8b90-d976-416f-a993-2ca3df342e69	1	OUTBOUND	2026-02-04 06:50:18.774807+00	\N
95f0cfc0-e88e-487d-be09-6e8ce4c5447d	1	OUTBOUND	2026-02-04 06:54:27.616008+00	\N
2f84f87b-c34e-481e-aa47-40a5e8736c38	2	MANAGE	2026-02-04 06:56:43.384757+00	\N
0b1552b4-58a0-421d-b3a4-364eaf717bf5	1	OUTBOUND	2026-02-04 06:56:55.625553+00	\N
47ee3dbe-72ca-44ef-8930-09a478bd3efd	1	OUTBOUND	2026-02-04 06:58:06.918217+00	\N
8f78a217-977e-4584-bc51-1fcae0cca4ae	1	INBOUND	2026-02-04 06:58:42.648216+00	2026-02-04 06:58:59.902783+00
f4e1c45e-99c6-4a73-8efd-200cbc4f0a9d	1	OUTBOUND	2026-02-04 07:01:09.278022+00	\N
a5c45f77-df3f-4870-91e8-cfa3ed29ce79	1	OUTBOUND	2026-02-04 07:04:52.66114+00	\N
666ed164-a1c4-43e9-91c7-a43a0cc52d76	1	INBOUND	2026-02-04 07:05:26.996617+00	\N
1e6209ef-9ec7-4b5a-99b1-b95d01e81754	1	OUTBOUND	2026-02-04 07:09:25.306067+00	\N
c6cd92e9-674c-467d-af9b-bc60ae2fba57	1	INBOUND	2026-02-04 07:32:30.331136+00	\N
fdbb82eb-b8a2-4c0a-a2d5-37af45a2326e	1	OUTBOUND	2026-02-04 06:59:02.056798+00	\N
a2810418-3842-44dc-b1cd-4126ca5ca36b	1	INBOUND	2026-02-04 07:01:26.574081+00	2026-02-04 07:01:43.407536+00
de7c3a6b-2202-4a6e-a6ac-e02bc2049558	1	OUTBOUND	2026-02-04 07:05:10.633334+00	\N
e4b8bf6a-0448-47b4-8a68-3459acbda239	1	OUTBOUND	2026-02-04 07:09:47.323308+00	\N
73068b0a-43a1-40cd-bbcf-3c9cb6a4f5db	1	OUTBOUND	2026-02-04 07:11:42.395273+00	\N
2e366a8f-1e6f-48d2-bfe3-d2b183be57fe	1	INBOUND	2026-02-04 07:27:32.78041+00	\N
3cc065ee-0ae0-4e65-b9da-dcfacfb50006	1	INBOUND	2026-02-04 07:33:10.662706+00	\N
80ad172e-62b9-43a6-bf50-0ceed05d51f3	2	MANAGE	2026-02-04 07:00:22.259977+00	\N
746ee193-3895-4038-b9af-daf7a0b13ea2	1	OUTBOUND	2026-02-04 07:01:59.030732+00	\N
9206a2f2-6d6b-4571-b8e6-a7ae3a498604	1	OUTBOUND	2026-02-04 07:02:29.638856+00	\N
324b3f7c-8d3b-4916-b2c6-a35d3bab0ab0	1	MANAGE	2026-02-04 07:03:38.147332+00	\N
71b2bc04-662c-4ef6-a238-71ecca8115cc	1	OUTBOUND	2026-02-04 07:04:59.318075+00	\N
788b4df9-5634-42e6-88bb-ec0ef17d39aa	1	INBOUND	2026-02-04 07:05:36.812842+00	2026-02-04 07:05:48.346807+00
b6067e98-2ace-488f-b883-7db466905867	1	OUTBOUND	2026-02-04 07:06:02.749425+00	\N
684d45b9-6550-4249-9617-934f2284c4c0	1	MANAGE	2026-02-04 07:06:16.552958+00	\N
3660c11a-a3aa-4256-88b1-df8b22335068	1	MANAGE	2026-02-04 07:06:48.088596+00	\N
76818628-d052-4ba3-af80-db13bbadd172	1	OUTBOUND	2026-02-04 07:09:58.635783+00	\N
ed224503-6360-4d86-aee5-4f68a94871f3	1	OUTBOUND	2026-02-04 07:11:07.628663+00	\N
16be6771-d43b-4de0-90b8-bfb730e56cf9	1	INBOUND	2026-02-04 07:11:21.253584+00	2026-02-04 07:11:32.444435+00
8031eb46-966f-41b9-ae84-6c9c3c5290f3	1	OUTBOUND	2026-02-04 07:11:50.119712+00	\N
81fbd51c-a2f6-46bf-8b47-0714d5d70f12	1	MANAGE	2026-02-04 07:13:08.738312+00	\N
2eb9d419-bfe4-4179-b44b-b05c12255ac6	1	MANAGE	2026-02-04 07:16:02.692057+00	2026-02-04 07:16:46.09273+00
4e41390d-eb4f-449a-afce-d59c8ec8b8e9	1	MANAGE	2026-02-04 07:21:55.295034+00	2026-02-04 07:22:33.944711+00
86d4a94a-05fc-473f-92d6-43330c3ec7b7	1	MANAGE	2026-02-04 07:22:46.185137+00	2026-02-04 07:23:30.252918+00
d7c32dfb-d092-466b-8073-12f2a2adbf0a	1	MANAGE	2026-02-04 07:26:47.832186+00	2026-02-04 07:27:27.171075+00
f98e196a-db89-410c-97f5-a85e8537fc1d	1	INBOUND	2026-02-04 07:27:50.969338+00	2026-02-04 07:28:17.677213+00
8f26452d-2848-40d2-9f3f-3354f674cf57	1	MANAGE	2026-02-04 07:28:28.122612+00	\N
25092b35-cbbe-4aa1-b0c2-cdc6c7313080	1	INBOUND	2026-02-04 07:36:54.691346+00	\N
06ad250d-5c07-4bff-95fa-d7bde477baf1	1	INBOUND	2026-02-04 07:37:18.67642+00	2026-02-04 07:37:53.688745+00
\.


--
-- Data for Name: temperature_event; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.temperature_event (event_id, start_log_id, end_log_id, event_type) FROM stdin;
58	8530	\N	TEMP_HIGH
59	9714	\N	TEMP_HIGH
60	10655	\N	TEMP_HIGH
61	10656	\N	TEMP_HIGH
\.


--
-- Data for Name: temperature_event_action; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.temperature_event_action (action_id, event_id, session_id, user_id, action_type, action_note, action_at, status) FROM stdin;
34	58	c3db20d9-64cc-4a70-a5fb-ca7081e5a068	2	DOOR	[원인] 외부 온도 영향\n[조치] 문 닫음\n[점검]\n- 1. 온도 센서가 정상 작동하는지 확인\n- 2. 냉장고 문이 완전히 닫혔는지 확인\n- 3. 필요시 약품을 다른 냉장고로 이송\n- 4. 온도 복구 시간 기록\n- 5. 약품 상태를 육안으로 확인	2026-02-03 10:22:02.76492+00	CONFIRMED
35	59	36490c12-3b56-4cf1-a3bf-ce9866d30243	1	CALL	[원인] 문 열림\n[조치] 긴급 이송 진행\n[점검]\n- 1. 냉장고 문이 완전히 닫혔는지 확인\n- 2. 온도 복구 시간 기록	2026-02-04 00:54:59.128687+00	CONFIRMED
36	60	2faca944-5957-441f-a35b-86f3a4d113f7	1	CALL	[원인] 기타\n[조치] 장비 점검 요청\n[점검]\n- 1. 온도 센서가 정상 작동하는지 확인	2026-02-04 01:57:17.16514+00	CONFIRMED
37	61	31a2c79b-0624-40e7-857a-759da924e371	2	CALL	[원인] 기타\n[조치] 장비 점검 요청\n[점검]\n- 1. 냉장고 문이 완전히 닫혔는지 확인	2026-02-04 02:58:13.857131+00	CONFIRMED
\.


--
-- Data for Name: temperature_log; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

COPY ypg_db_dev.temperature_log (temp_log_id, temperature, recorded_at, is_abnormal) FROM stdin;
9501	22.225	2026-02-03 10:54:21.207+00	t
9503	22.475	2026-02-03 10:54:27.232+00	t
9507	22.225	2026-02-03 10:54:39.282+00	t
9512	22.225	2026-02-03 10:54:54.344+00	t
9517	22.225	2026-02-03 10:55:09.432+00	t
9522	22.225	2026-02-03 10:55:24.494+00	t
9526	22.225	2026-02-03 10:55:36.518+00	t
9531	22.225	2026-02-03 10:55:51.629+00	t
9536	22.225	2026-02-03 10:56:06.689+00	t
9541	22.225	2026-02-03 10:56:21.773+00	t
9545	22.225	2026-02-03 10:56:33.898+00	t
9550	22.225	2026-02-03 10:56:48.983+00	t
9555	22.225	2026-02-03 10:57:04.044+00	t
9559	22.225	2026-02-03 10:57:16.141+00	t
9564	22.225	2026-02-03 10:57:31.202+00	t
9572	22.225	2026-02-03 10:57:55.297+00	t
9583	22.2	2026-02-03 10:58:28.457+00	t
9590	22.225	2026-02-03 10:58:49.616+00	t
9593	22.225	2026-02-03 10:58:58.678+00	t
9595	22.225	2026-02-03 10:59:04.702+00	t
9599	22.225	2026-02-03 10:59:16.753+00	t
9601	22.225	2026-02-03 10:59:22.777+00	t
9611	22.225	2026-02-03 10:59:52.896+00	t
9613	22.225	2026-02-03 10:59:58.922+00	t
9615	22.225	2026-02-03 11:00:04.97+00	t
9624	22.475	2026-02-03 11:00:32.13+00	t
9629	22.225	2026-02-03 11:00:47.169+00	t
9634	22.225	2026-02-03 11:01:02.253+00	t
9639	22.225	2026-02-03 11:01:17.337+00	t
9648	22.225	2026-02-03 11:01:44.547+00	t
9653	22.225	2026-02-03 11:01:59.633+00	t
9658	22.225	2026-02-03 11:02:14.72+00	t
9663	22.475	2026-02-03 11:02:29.807+00	t
9667	22.225	2026-02-03 11:02:41.855+00	t
9672	22.225	2026-02-03 11:02:56.941+00	t
9677	22.225	2026-02-03 11:03:12.028+00	t
9682	22.225	2026-02-03 11:03:27.09+00	t
9686	22.225	2026-02-03 11:03:39.113+00	t
9691	22.225	2026-02-03 11:03:54.172+00	t
9696	22.225	2026-02-03 11:04:09.284+00	t
9701	22.225	2026-02-03 11:04:24.326+00	t
9705	22.225	2026-02-03 11:04:36.429+00	t
9710	22.225	2026-02-03 11:04:51.472+00	t
9714	22.225	2026-02-03 11:05:15.628+00	t
9718	22.225	2026-02-03 11:05:27.678+00	t
9723	22.225	2026-02-03 11:05:42.814+00	t
9728	22.2	2026-02-03 11:05:57.898+00	t
9737	22.225	2026-02-03 11:06:25.056+00	t
9742	22.225	2026-02-03 11:06:40.116+00	t
9747	22.225	2026-02-03 11:06:55.203+00	t
9752	22.225	2026-02-03 11:07:10.288+00	t
9756	22.225	2026-02-03 11:07:22.335+00	t
9761	22.225	2026-02-03 11:07:37.446+00	t
9766	22.225	2026-02-03 11:07:52.534+00	t
9771	22.225	2026-02-03 11:08:07.567+00	t
9775	22.225	2026-02-03 11:08:19.617+00	t
9780	22.225	2026-02-03 11:08:34.728+00	t
9785	22.225	2026-02-03 11:08:49.765+00	t
9790	22.225	2026-02-03 11:09:04.849+00	t
9794	22.225	2026-02-03 11:09:16.898+00	t
9799	22.225	2026-02-03 11:09:32.009+00	t
9804	22.225	2026-02-03 11:09:47.096+00	t
9809	22.225	2026-02-03 11:10:02.181+00	t
9813	22.225	2026-02-03 11:10:14.256+00	t
9818	22.225	2026-02-03 11:10:29.315+00	t
9823	22.225	2026-02-03 11:10:44.401+00	t
9828	22.225	2026-02-03 11:10:59.486+00	t
9837	22.225	2026-02-03 11:11:26.67+00	t
9842	22.225	2026-02-03 11:11:41.781+00	t
9847	22.225	2026-02-03 11:11:56.866+00	t
9852	22.225	2026-02-03 11:12:11.978+00	t
9856	22.225	2026-02-03 11:12:24.076+00	t
9861	22.225	2026-02-03 11:12:39.162+00	t
9866	22.225	2026-02-03 11:12:54.273+00	t
9871	22.2	2026-02-03 11:13:09.358+00	t
9875	22.225	2026-02-03 11:13:21.483+00	t
9880	21.725	2026-02-03 11:13:36.568+00	t
9885	22.225	2026-02-03 11:13:51.653+00	t
9890	22.225	2026-02-03 11:14:06.74+00	t
9894	22.225	2026-02-03 11:14:18.812+00	t
9899	22.225	2026-02-03 11:14:33.873+00	t
9904	21.725	2026-02-03 11:14:48.985+00	t
9909	22.225	2026-02-03 11:15:04.07+00	t
9913	22.225	2026-02-03 11:15:16.119+00	t
10841	21.7	2026-02-04 03:06:46.636+00	t
10846	21.7	2026-02-04 03:07:01.766+00	t
10851	21.7	2026-02-04 03:07:16.947+00	t
10856	21.725	2026-02-04 03:07:32.03+00	t
10861	21.975	2026-02-04 03:07:47.162+00	t
10872	21.725	2026-02-04 03:08:20.505+00	t
10874	21.725	2026-02-04 03:08:26.529+00	t
10882	21.75	2026-02-04 03:08:50.671+00	t
10887	22.0	2026-02-04 03:09:05.8+00	t
10897	22.0	2026-02-04 03:09:36.106+00	t
10909	22.025	2026-02-04 03:10:12.436+00	t
10919	22.025	2026-02-04 03:10:42.695+00	t
10924	22.025	2026-02-04 03:10:57.824+00	t
10926	22.025	2026-02-04 03:11:03.898+00	t
10932	22.025	2026-02-04 03:11:22.013+00	t
10934	22.025	2026-02-04 03:11:28.084+00	t
10936	22.05	2026-02-04 03:11:34.155+00	t
10942	22.05	2026-02-04 03:11:52.32+00	t
10947	22.05	2026-02-04 03:12:07.451+00	t
10952	22.075	2026-02-04 03:12:22.536+00	t
10954	22.075	2026-02-04 03:12:28.56+00	t
10956	22.075	2026-02-04 03:12:34.585+00	t
10962	22.075	2026-02-04 03:12:52.658+00	t
10967	22.075	2026-02-04 03:13:07.766+00	t
10975	22.075	2026-02-04 03:13:31.862+00	t
10980	22.075	2026-02-04 03:13:46.997+00	t
10985	22.075	2026-02-04 03:14:02.056+00	t
10990	22.1	2026-02-04 03:14:17.165+00	t
10997	22.1	2026-02-04 03:14:38.249+00	t
11002	22.1	2026-02-04 03:14:53.332+00	t
11007	22.1	2026-02-04 03:15:08.417+00	t
11012	22.125	2026-02-04 03:15:23.452+00	t
11016	22.125	2026-02-04 03:15:35.5+00	t
11021	22.125	2026-02-04 03:15:50.587+00	t
11026	22.125	2026-02-04 03:16:05.622+00	t
11031	22.15	2026-02-04 03:16:20.731+00	t
11035	22.15	2026-02-04 03:16:32.8+00	t
11040	22.15	2026-02-04 03:16:47.931+00	t
11045	22.15	2026-02-04 03:17:03.01+00	t
11050	22.15	2026-02-04 03:17:18.117+00	t
11054	22.4	2026-02-04 03:17:30.211+00	t
11059	22.175	2026-02-04 03:17:45.368+00	t
11064	22.675	2026-02-04 03:18:00.453+00	t
11069	22.675	2026-02-04 03:18:15.537+00	t
11073	22.425	2026-02-04 03:18:27.635+00	t
11078	22.7	2026-02-04 03:18:42.67+00	t
11083	22.2	2026-02-04 03:18:57.802+00	t
11094	22.7	2026-02-04 03:19:31.05+00	t
11099	22.45	2026-02-04 03:19:46.181+00	t
11104	22.7	2026-02-04 03:20:01.262+00	t
11109	22.7	2026-02-04 03:20:16.393+00	t
11113	22.7	2026-02-04 03:20:28.463+00	t
9502	22.225	2026-02-03 10:54:24.245+00	t
9509	22.225	2026-02-03 10:54:45.332+00	t
9514	22.225	2026-02-03 10:55:00.369+00	t
9519	22.225	2026-02-03 10:55:15.458+00	t
9524	22.225	2026-02-03 10:55:30.493+00	t
9528	22.225	2026-02-03 10:55:42.566+00	t
9533	22.225	2026-02-03 10:55:57.653+00	t
9538	22.225	2026-02-03 10:56:12.714+00	t
9543	22.225	2026-02-03 10:56:27.823+00	t
9547	22.225	2026-02-03 10:56:39.896+00	t
9552	22.225	2026-02-03 10:56:55.007+00	t
9556	22.225	2026-02-03 10:57:07.055+00	t
9561	22.225	2026-02-03 10:57:22.14+00	t
9565	22.225	2026-02-03 10:57:34.213+00	t
9567	22.225	2026-02-03 10:57:40.237+00	t
9568	22.225	2026-02-03 10:57:43.249+00	t
9580	22.2	2026-02-03 10:58:19.445+00	t
9584	22.2	2026-02-03 10:58:31.495+00	t
9586	22.225	2026-02-03 10:58:37.542+00	t
9587	22.225	2026-02-03 10:58:40.58+00	t
9591	22.225	2026-02-03 10:58:52.653+00	t
9592	22.225	2026-02-03 10:58:55.641+00	t
9594	22.225	2026-02-03 10:59:01.665+00	t
9600	22.225	2026-02-03 10:59:19.739+00	t
9604	22.475	2026-02-03 10:59:31.813+00	t
9610	22.225	2026-02-03 10:59:49.885+00	t
9612	22.225	2026-02-03 10:59:55.934+00	t
9620	21.975	2026-02-03 11:00:20.058+00	t
9622	22.225	2026-02-03 11:00:26.082+00	t
9626	22.225	2026-02-03 11:00:38.155+00	t
9631	22.475	2026-02-03 11:00:53.217+00	t
9636	22.225	2026-02-03 11:01:08.278+00	t
9641	22.225	2026-02-03 11:01:23.387+00	t
9645	22.225	2026-02-03 11:01:35.461+00	t
9650	22.225	2026-02-03 11:01:50.573+00	t
9655	22.225	2026-02-03 11:02:05.657+00	t
9660	22.225	2026-02-03 11:02:20.744+00	t
9664	22.225	2026-02-03 11:02:32.793+00	t
9669	22.225	2026-02-03 11:02:47.903+00	t
9674	22.225	2026-02-03 11:03:02.965+00	t
9679	22.225	2026-02-03 11:03:18.026+00	t
9688	22.225	2026-02-03 11:03:45.136+00	t
9693	22.225	2026-02-03 11:04:00.22+00	t
9698	22.225	2026-02-03 11:04:15.31+00	t
9703	22.225	2026-02-03 11:04:30.352+00	t
9707	22.225	2026-02-03 11:04:42.431+00	t
9712	22.225	2026-02-03 11:04:57.523+00	t
9717	22.225	2026-02-03 11:05:24.69+00	t
9722	22.225	2026-02-03 11:05:39.776+00	t
9727	22.225	2026-02-03 11:05:54.86+00	t
9732	22.2	2026-02-03 11:06:09.995+00	t
9736	22.225	2026-02-03 11:06:22.045+00	t
9741	22.225	2026-02-03 11:06:37.128+00	t
9746	22.225	2026-02-03 11:06:52.216+00	t
9751	22.225	2026-02-03 11:07:07.276+00	t
9755	22.225	2026-02-03 11:07:19.325+00	t
9760	22.225	2026-02-03 11:07:34.409+00	t
9765	22.225	2026-02-03 11:07:49.496+00	t
9770	22.225	2026-02-03 11:08:04.557+00	t
9774	22.225	2026-02-03 11:08:16.631+00	t
9779	22.225	2026-02-03 11:08:31.691+00	t
9784	22.225	2026-02-03 11:08:46.777+00	t
9789	22.225	2026-02-03 11:09:01.811+00	t
9793	22.225	2026-02-03 11:09:13.911+00	t
9798	22.225	2026-02-03 11:09:28.971+00	t
9803	21.975	2026-02-03 11:09:44.059+00	t
9808	22.225	2026-02-03 11:09:59.17+00	t
9817	22.225	2026-02-03 11:10:26.329+00	t
9822	22.225	2026-02-03 11:10:41.413+00	t
9827	22.225	2026-02-03 11:10:56.449+00	t
9832	22.225	2026-02-03 11:11:11.584+00	t
9836	22.225	2026-02-03 11:11:23.658+00	t
9841	22.225	2026-02-03 11:11:38.743+00	t
9846	22.225	2026-02-03 11:11:53.856+00	t
9851	22.225	2026-02-03 11:12:08.941+00	t
9855	22.225	2026-02-03 11:12:21.039+00	t
9860	22.225	2026-02-03 11:12:36.15+00	t
9865	21.975	2026-02-03 11:12:51.235+00	t
9870	22.225	2026-02-03 11:13:06.348+00	t
9874	22.225	2026-02-03 11:13:18.445+00	t
9879	22.225	2026-02-03 11:13:33.531+00	t
9884	22.225	2026-02-03 11:13:48.641+00	t
9889	22.225	2026-02-03 11:14:03.752+00	t
9893	22.225	2026-02-03 11:14:15.801+00	t
9898	22.225	2026-02-03 11:14:30.885+00	t
9903	22.225	2026-02-03 11:14:45.946+00	t
9908	22.225	2026-02-03 11:15:01.033+00	t
9912	22.225	2026-02-03 11:15:13.132+00	t
10843	21.7	2026-02-04 03:06:52.659+00	t
10845	21.7	2026-02-04 03:06:58.73+00	t
10848	21.95	2026-02-04 03:07:07.838+00	t
10850	21.7	2026-02-04 03:07:13.911+00	t
10855	21.725	2026-02-04 03:07:29.044+00	t
10858	21.975	2026-02-04 03:07:38.102+00	t
10860	21.725	2026-02-04 03:07:44.124+00	t
10866	21.975	2026-02-04 03:08:02.339+00	t
10871	21.725	2026-02-04 03:08:17.469+00	t
10875	21.725	2026-02-04 03:08:29.565+00	t
10880	21.975	2026-02-04 03:08:44.649+00	t
10886	21.75	2026-02-04 03:09:02.764+00	t
10888	22.0	2026-02-04 03:09:08.835+00	t
10891	22.0	2026-02-04 03:09:17.942+00	t
10893	22.0	2026-02-04 03:09:23.964+00	t
10896	22.0	2026-02-04 03:09:33.071+00	t
10898	22.0	2026-02-04 03:09:39.093+00	t
10901	22.0	2026-02-04 03:09:48.2+00	t
10903	22.0	2026-02-04 03:09:54.271+00	t
10908	22.025	2026-02-04 03:10:09.401+00	t
10911	22.025	2026-02-04 03:10:18.459+00	t
10913	22.025	2026-02-04 03:10:24.53+00	t
10916	22.025	2026-02-04 03:10:33.637+00	t
10918	22.025	2026-02-04 03:10:39.659+00	t
10921	22.025	2026-02-04 03:10:48.766+00	t
10923	22.025	2026-02-04 03:10:54.837+00	t
10928	22.025	2026-02-04 03:11:09.919+00	t
10931	22.025	2026-02-04 03:11:18.977+00	t
10933	22.025	2026-02-04 03:11:25.048+00	t
10939	22.05	2026-02-04 03:11:43.213+00	t
10941	22.05	2026-02-04 03:11:49.285+00	t
10944	22.05	2026-02-04 03:11:58.344+00	t
10946	22.05	2026-02-04 03:12:04.415+00	t
10957	22.075	2026-02-04 03:12:37.573+00	t
10965	22.075	2026-02-04 03:13:01.693+00	t
10970	22.075	2026-02-04 03:13:16.777+00	t
10977	22.075	2026-02-04 03:13:37.935+00	t
10979	22.075	2026-02-04 03:13:43.959+00	t
11000	22.1	2026-02-04 03:14:47.285+00	t
11005	22.1	2026-02-04 03:15:02.394+00	t
11010	22.1	2026-02-04 03:15:17.429+00	t
11014	22.125	2026-02-04 03:15:29.476+00	t
11019	22.125	2026-02-04 03:15:44.561+00	t
11024	22.125	2026-02-04 03:15:59.598+00	t
11029	22.125	2026-02-04 03:16:14.658+00	t
11038	22.15	2026-02-04 03:16:41.858+00	t
11043	22.15	2026-02-04 03:16:56.964+00	t
11048	22.15	2026-02-04 03:17:12.094+00	t
9504	22.225	2026-02-03 10:54:30.271+00	t
9508	22.225	2026-02-03 10:54:42.293+00	t
9513	22.225	2026-02-03 10:54:57.382+00	t
9518	22.225	2026-02-03 10:55:12.42+00	t
9523	22.225	2026-02-03 10:55:27.482+00	t
9527	22.225	2026-02-03 10:55:39.529+00	t
9532	22.225	2026-02-03 10:55:54.615+00	t
9537	22.225	2026-02-03 10:56:09.726+00	t
9542	22.225	2026-02-03 10:56:24.811+00	t
9546	22.225	2026-02-03 10:56:36.885+00	t
9551	21.975	2026-02-03 10:56:52.021+00	t
9560	22.225	2026-02-03 10:57:19.129+00	t
9569	22.225	2026-02-03 10:57:46.286+00	t
9573	22.225	2026-02-03 10:57:58.334+00	t
9574	22.225	2026-02-03 10:58:01.372+00	t
9578	22.225	2026-02-03 10:58:13.395+00	t
9579	22.2	2026-02-03 10:58:16.407+00	t
9596	22.225	2026-02-03 10:59:07.69+00	t
9603	21.975	2026-02-03 10:59:28.776+00	t
9607	22.225	2026-02-03 10:59:40.849+00	t
9609	22.225	2026-02-03 10:59:46.897+00	t
9617	22.225	2026-02-03 11:00:10.995+00	t
9619	22.225	2026-02-03 11:00:17.02+00	t
9625	22.225	2026-02-03 11:00:35.118+00	t
9630	22.225	2026-02-03 11:00:50.18+00	t
9635	22.475	2026-02-03 11:01:05.29+00	t
9640	22.225	2026-02-03 11:01:20.375+00	t
9644	22.225	2026-02-03 11:01:32.45+00	t
9649	22.475	2026-02-03 11:01:47.585+00	t
9654	22.225	2026-02-03 11:02:02.671+00	t
9659	22.225	2026-02-03 11:02:17.707+00	t
9668	22.225	2026-02-03 11:02:44.866+00	t
9673	22.225	2026-02-03 11:02:59.978+00	t
9678	22.225	2026-02-03 11:03:15.015+00	t
9683	22.225	2026-02-03 11:03:30.077+00	t
9687	22.225	2026-02-03 11:03:42.151+00	t
9692	22.225	2026-02-03 11:03:57.183+00	t
9697	22.225	2026-02-03 11:04:12.271+00	t
9702	22.225	2026-02-03 11:04:27.339+00	t
9706	22.225	2026-02-03 11:04:39.419+00	t
9711	21.975	2026-02-03 11:04:54.51+00	t
9715	22.225	2026-02-03 11:05:18.615+00	t
9720	22.225	2026-02-03 11:05:33.726+00	t
9725	22.225	2026-02-03 11:05:48.812+00	t
1302	25.325	2026-01-30 02:11:42.115+00	f
1304	25.325	2026-01-30 02:11:48.137+00	f
1306	25.325	2026-01-30 02:11:54.208+00	f
1308	25.325	2026-01-30 02:12:00.28+00	f
1310	25.325	2026-01-30 02:12:06.303+00	f
1312	25.325	2026-01-30 02:12:12.372+00	f
1314	25.325	2026-01-30 02:12:18.444+00	f
1316	25.325	2026-01-30 02:12:24.466+00	f
1318	25.325	2026-01-30 02:12:30.536+00	f
1320	25.325	2026-01-30 02:12:36.607+00	f
1322	25.325	2026-01-30 02:12:42.63+00	f
1324	25.325	2026-01-30 02:12:48.701+00	f
1326	25.325	2026-01-30 02:12:54.77+00	f
1328	25.325	2026-01-30 02:13:00.841+00	f
1330	25.325	2026-01-30 02:13:06.911+00	f
1332	25.325	2026-01-30 02:13:12.981+00	f
1334	25.325	2026-01-30 02:13:19.052+00	f
1336	25.325	2026-01-30 02:13:25.122+00	f
1338	25.325	2026-01-30 02:13:31.192+00	f
1340	25.325	2026-01-30 02:13:37.263+00	f
1342	25.325	2026-01-30 02:13:43.332+00	f
1344	25.075	2026-01-30 02:13:49.402+00	f
1346	25.325	2026-01-30 02:13:55.474+00	f
1348	25.325	2026-01-30 02:14:01.543+00	f
1350	25.325	2026-01-30 02:14:07.612+00	f
1352	25.325	2026-01-30 02:14:13.683+00	f
1354	25.325	2026-01-30 02:14:19.752+00	f
1356	25.325	2026-01-30 02:14:25.823+00	f
1358	25.325	2026-01-30 02:14:31.893+00	f
1360	25.325	2026-01-30 02:14:37.962+00	f
1362	25.325	2026-01-30 02:14:44.033+00	f
1364	25.325	2026-01-30 02:14:50.104+00	f
1366	25.325	2026-01-30 02:14:56.173+00	f
1368	25.325	2026-01-30 02:15:02.243+00	f
1370	25.325	2026-01-30 02:15:08.314+00	f
1372	25.325	2026-01-30 02:15:14.383+00	f
1374	25.325	2026-01-30 02:15:20.454+00	f
1376	25.325	2026-01-30 02:15:26.524+00	f
1378	25.325	2026-01-30 02:15:32.595+00	f
1380	25.35	2026-01-30 02:15:38.666+00	f
1382	25.325	2026-01-30 02:15:44.689+00	f
1384	25.325	2026-01-30 02:15:50.761+00	f
1386	25.325	2026-01-30 02:15:56.831+00	f
1388	25.075	2026-01-30 02:16:02.901+00	f
1390	25.325	2026-01-30 02:16:08.972+00	f
1392	25.325	2026-01-30 02:16:15.041+00	f
1394	25.325	2026-01-30 02:16:21.112+00	f
1396	25.325	2026-01-30 02:16:27.182+00	f
1398	25.325	2026-01-30 02:16:33.252+00	f
1400	25.325	2026-01-30 02:16:39.322+00	f
1402	25.325	2026-01-30 02:16:45.392+00	f
1404	25.35	2026-01-30 02:16:51.463+00	f
1406	25.35	2026-01-30 02:16:57.532+00	f
1408	25.35	2026-01-30 02:17:03.603+00	f
1410	25.325	2026-01-30 02:17:09.674+00	f
1412	25.35	2026-01-30 02:17:15.743+00	f
1414	25.35	2026-01-30 02:17:21.765+00	f
1416	25.35	2026-01-30 02:17:27.836+00	f
1418	25.35	2026-01-30 02:17:33.858+00	f
1420	25.35	2026-01-30 02:17:39.93+00	f
1422	25.325	2026-01-30 02:17:46+00	f
1424	25.35	2026-01-30 02:17:52.069+00	f
1426	25.35	2026-01-30 02:17:58.14+00	f
1428	25.35	2026-01-30 02:18:04.211+00	f
1430	25.35	2026-01-30 02:18:10.282+00	f
1432	25.35	2026-01-30 02:18:16.306+00	f
1434	25.35	2026-01-30 02:18:22.375+00	f
1436	25.35	2026-01-30 02:18:28.446+00	f
1438	25.35	2026-01-30 02:18:34.47+00	f
1440	25.35	2026-01-30 02:18:40.539+00	f
1441	25.35	2026-01-30 02:18:43.575+00	f
1443	25.35	2026-01-30 02:18:49.597+00	f
1445	25.325	2026-01-30 02:18:55.668+00	f
1447	25.35	2026-01-30 02:19:01.739+00	f
1449	25.35	2026-01-30 02:19:07.761+00	f
1451	25.35	2026-01-30 02:19:13.832+00	f
1453	25.35	2026-01-30 02:19:19.903+00	f
1455	25.35	2026-01-30 02:19:25.925+00	f
1457	25.35	2026-01-30 02:19:31.996+00	f
1459	25.35	2026-01-30 02:19:38.067+00	f
1461	25.35	2026-01-30 02:19:44.089+00	f
1463	25.35	2026-01-30 02:19:50.161+00	f
1465	25.35	2026-01-30 02:19:56.23+00	f
1467	25.35	2026-01-30 02:20:02.252+00	f
1469	25.35	2026-01-30 02:20:08.324+00	f
1471	25.35	2026-01-30 02:20:14.394+00	f
1473	25.375	2026-01-30 02:20:20.416+00	f
1475	25.35	2026-01-30 02:20:26.488+00	f
1477	25.35	2026-01-30 02:20:32.557+00	f
1479	25.35	2026-01-30 02:20:38.627+00	f
1481	25.375	2026-01-30 02:20:44.698+00	f
1483	25.375	2026-01-30 02:20:50.768+00	f
9505	22.225	2026-02-03 10:54:33.257+00	t
9510	22.225	2026-02-03 10:54:48.319+00	t
9515	22.225	2026-02-03 10:55:03.407+00	t
9520	22.225	2026-02-03 10:55:18.446+00	t
9529	22.475	2026-02-03 10:55:45.604+00	t
9534	22.225	2026-02-03 10:56:00.69+00	t
9539	21.725	2026-02-03 10:56:15.725+00	t
9544	22.225	2026-02-03 10:56:30.86+00	t
9548	22.225	2026-02-03 10:56:42.934+00	t
9553	22.225	2026-02-03 10:56:58.045+00	t
9557	22.225	2026-02-03 10:57:10.093+00	t
9562	22.225	2026-02-03 10:57:25.177+00	t
9566	22.225	2026-02-03 10:57:37.25+00	t
9571	22.225	2026-02-03 10:57:52.286+00	t
9581	22.2	2026-02-03 10:58:22.432+00	t
9585	22.225	2026-02-03 10:58:34.531+00	t
9588	22.225	2026-02-03 10:58:43.638+00	t
9589	22.225	2026-02-03 10:58:46.605+00	t
9606	22.225	2026-02-03 10:59:37.837+00	t
9608	22.225	2026-02-03 10:59:43.86+00	t
9614	22.225	2026-02-03 11:00:01.933+00	t
9616	22.225	2026-02-03 11:00:08.008+00	t
9618	22.225	2026-02-03 11:00:14.034+00	t
9628	22.475	2026-02-03 11:00:44.181+00	t
9633	22.475	2026-02-03 11:00:59.242+00	t
9638	22.225	2026-02-03 11:01:14.326+00	t
9643	22.225	2026-02-03 11:01:29.462+00	t
9647	22.225	2026-02-03 11:01:41.51+00	t
9652	22.225	2026-02-03 11:01:56.621+00	t
9657	22.225	2026-02-03 11:02:11.682+00	t
9662	22.225	2026-02-03 11:02:26.769+00	t
9666	22.225	2026-02-03 11:02:38.817+00	t
9671	22.225	2026-02-03 11:02:53.953+00	t
9676	22.225	2026-02-03 11:03:08.99+00	t
9681	22.225	2026-02-03 11:03:24.052+00	t
9685	22.225	2026-02-03 11:03:36.127+00	t
9690	22.225	2026-02-03 11:03:51.16+00	t
9695	22.225	2026-02-03 11:04:06.245+00	t
9700	22.225	2026-02-03 11:04:21.337+00	t
9704	22.225	2026-02-03 11:04:33.391+00	t
9709	22.225	2026-02-03 11:04:48.46+00	t
9719	22.225	2026-02-03 11:05:30.689+00	t
9724	22.225	2026-02-03 11:05:45.801+00	t
9729	22.2	2026-02-03 11:06:00.935+00	t
9733	22.225	2026-02-03 11:06:13.033+00	t
9738	22.225	2026-02-03 11:06:28.093+00	t
9743	22.225	2026-02-03 11:06:43.153+00	t
9748	22.225	2026-02-03 11:06:58.214+00	t
9757	22.475	2026-02-03 11:07:25.373+00	t
9762	22.225	2026-02-03 11:07:40.434+00	t
9767	22.225	2026-02-03 11:07:55.52+00	t
9772	22.225	2026-02-03 11:08:10.605+00	t
9776	22.225	2026-02-03 11:08:22.655+00	t
9781	22.225	2026-02-03 11:08:37.716+00	t
9786	22.225	2026-02-03 11:08:52.776+00	t
9791	22.225	2026-02-03 11:09:07.886+00	t
9795	22.225	2026-02-03 11:09:19.935+00	t
9800	22.225	2026-02-03 11:09:35.046+00	t
9805	22.225	2026-02-03 11:09:50.134+00	t
9810	22.225	2026-02-03 11:10:05.218+00	t
9814	22.225	2026-02-03 11:10:17.243+00	t
9819	22.225	2026-02-03 11:10:32.327+00	t
9824	22.225	2026-02-03 11:10:47.438+00	t
9829	22.225	2026-02-03 11:11:02.497+00	t
9833	22.225	2026-02-03 11:11:14.622+00	t
9838	22.225	2026-02-03 11:11:29.707+00	t
9843	22.225	2026-02-03 11:11:44.793+00	t
9848	22.225	2026-02-03 11:11:59.904+00	t
9857	22.225	2026-02-03 11:12:27.114+00	t
9862	22.225	2026-02-03 11:12:42.2+00	t
9867	22.225	2026-02-03 11:12:57.285+00	t
9872	22.225	2026-02-03 11:13:12.396+00	t
9876	22.225	2026-02-03 11:13:24.471+00	t
9881	22.225	2026-02-03 11:13:39.555+00	t
9886	22.225	2026-02-03 11:13:54.691+00	t
9891	21.725	2026-02-03 11:14:09.752+00	t
9895	22.225	2026-02-03 11:14:21.849+00	t
9900	22.225	2026-02-03 11:14:36.884+00	t
9905	22.2	2026-02-03 11:14:51.97+00	t
9910	21.725	2026-02-03 11:15:07.057+00	t
9914	22.225	2026-02-03 11:15:19.131+00	t
10849	21.7	2026-02-04 03:07:10.874+00	t
10859	21.725	2026-02-04 03:07:41.138+00	t
10864	21.725	2026-02-04 03:07:56.268+00	t
10869	21.725	2026-02-04 03:08:11.398+00	t
10879	21.725	2026-02-04 03:08:41.61+00	t
10884	21.75	2026-02-04 03:08:56.741+00	t
10889	22.0	2026-02-04 03:09:11.871+00	t
10899	22.0	2026-02-04 03:09:42.129+00	t
10904	22.0	2026-02-04 03:09:57.307+00	t
10906	22.0	2026-02-04 03:10:03.33+00	t
10915	22.025	2026-02-04 03:10:30.601+00	t
10920	22.025	2026-02-04 03:10:45.731+00	t
10925	22.025	2026-02-04 03:11:00.861+00	t
10930	22.025	2026-02-04 03:11:15.941+00	t
10935	22.025	2026-02-04 03:11:31.119+00	t
10940	22.05	2026-02-04 03:11:46.249+00	t
10948	22.05	2026-02-04 03:12:10.488+00	t
10953	22.075	2026-02-04 03:12:25.524+00	t
10959	22.075	2026-02-04 03:12:43.597+00	t
10961	22.075	2026-02-04 03:12:49.621+00	t
10964	22.075	2026-02-04 03:12:58.656+00	t
10966	22.075	2026-02-04 03:13:04.729+00	t
10972	22.075	2026-02-04 03:13:22.801+00	t
10974	22.075	2026-02-04 03:13:28.826+00	t
10976	22.075	2026-02-04 03:13:34.899+00	t
10981	22.075	2026-02-04 03:13:49.983+00	t
10984	22.075	2026-02-04 03:13:59.019+00	t
10986	22.075	2026-02-04 03:14:05.092+00	t
10992	22.1	2026-02-04 03:14:23.164+00	t
10994	22.1	2026-02-04 03:14:29.188+00	t
10996	22.1	2026-02-04 03:14:35.212+00	t
11001	22.1	2026-02-04 03:14:50.296+00	t
11006	22.1	2026-02-04 03:15:05.38+00	t
11011	22.125	2026-02-04 03:15:20.466+00	t
11015	22.125	2026-02-04 03:15:32.513+00	t
11020	22.125	2026-02-04 03:15:47.549+00	t
11025	22.125	2026-02-04 03:16:02.634+00	t
11030	22.15	2026-02-04 03:16:17.694+00	t
11034	22.15	2026-02-04 03:16:29.764+00	t
11039	22.15	2026-02-04 03:16:44.894+00	t
11044	22.15	2026-02-04 03:17:00+00	t
11049	22.15	2026-02-04 03:17:15.13+00	t
11053	22.15	2026-02-04 03:17:27.201+00	t
11058	22.175	2026-02-04 03:17:42.331+00	t
11063	22.425	2026-02-04 03:17:57.415+00	t
11068	22.175	2026-02-04 03:18:12.501+00	t
11077	22.45	2026-02-04 03:18:39.683+00	t
11082	22.45	2026-02-04 03:18:54.766+00	t
11088	22.7	2026-02-04 03:19:12.907+00	t
11091	22.7	2026-02-04 03:19:21.966+00	t
11093	22.7	2026-02-04 03:19:28.014+00	t
11098	22.7	2026-02-04 03:19:43.144+00	t
11103	22.7	2026-02-04 03:19:58.251+00	t
11108	22.7	2026-02-04 03:20:13.356+00	t
11117	22.7	2026-02-04 03:20:40.582+00	t
9506	22.225	2026-02-03 10:54:36.295+00	t
9511	22.225	2026-02-03 10:54:51.356+00	t
9516	22.225	2026-02-03 10:55:06.395+00	t
9521	22.225	2026-02-03 10:55:21.457+00	t
9525	22.225	2026-02-03 10:55:33.53+00	t
9530	22.225	2026-02-03 10:55:48.59+00	t
9535	22.225	2026-02-03 10:56:03.678+00	t
9540	22.225	2026-02-03 10:56:18.762+00	t
9549	22.225	2026-02-03 10:56:45.946+00	t
9554	22.225	2026-02-03 10:57:01.032+00	t
9558	22.225	2026-02-03 10:57:13.104+00	t
9563	22.225	2026-02-03 10:57:28.215+00	t
9570	22.225	2026-02-03 10:57:49.274+00	t
9575	22.225	2026-02-03 10:58:04.359+00	t
9576	22.225	2026-02-03 10:58:07.37+00	t
9577	22.2	2026-02-03 10:58:10.408+00	t
9582	22.2	2026-02-03 10:58:25.471+00	t
9597	22.225	2026-02-03 10:59:10.727+00	t
9598	22.225	2026-02-03 10:59:13.715+00	t
9602	22.225	2026-02-03 10:59:25.764+00	t
9605	22.225	2026-02-03 10:59:34.851+00	t
9621	22.225	2026-02-03 11:00:23.094+00	t
9623	22.225	2026-02-03 11:00:29.093+00	t
9627	22.225	2026-02-03 11:00:41.143+00	t
9632	22.225	2026-02-03 11:00:56.255+00	t
9637	22.225	2026-02-03 11:01:11.289+00	t
9642	22.225	2026-02-03 11:01:26.424+00	t
9646	22.225	2026-02-03 11:01:38.498+00	t
9651	22.225	2026-02-03 11:01:53.584+00	t
9656	22.225	2026-02-03 11:02:08.695+00	t
9661	22.225	2026-02-03 11:02:23.782+00	t
9665	22.475	2026-02-03 11:02:35.831+00	t
9670	22.225	2026-02-03 11:02:50.915+00	t
9675	22.225	2026-02-03 11:03:06.004+00	t
9680	22.225	2026-02-03 11:03:21.065+00	t
9684	22.225	2026-02-03 11:03:33.089+00	t
9689	22.225	2026-02-03 11:03:48.174+00	t
9694	22.225	2026-02-03 11:04:03.258+00	t
9699	22.225	2026-02-03 11:04:18.299+00	t
9708	22.225	2026-02-03 11:04:45.47+00	t
9713	22.225	2026-02-03 11:05:00.535+00	t
9716	22.225	2026-02-03 11:05:21.653+00	t
9721	22.225	2026-02-03 11:05:36.738+00	t
9726	21.725	2026-02-03 11:05:51.849+00	t
9731	22.2	2026-02-03 11:06:07.007+00	t
9735	22.2	2026-02-03 11:06:19.057+00	t
9740	22.225	2026-02-03 11:06:34.091+00	t
9745	22.225	2026-02-03 11:06:49.178+00	t
9750	22.225	2026-02-03 11:07:04.289+00	t
9754	22.225	2026-02-03 11:07:16.313+00	t
9759	22.225	2026-02-03 11:07:31.398+00	t
9764	22.225	2026-02-03 11:07:46.459+00	t
9769	22.225	2026-02-03 11:08:01.569+00	t
9773	22.225	2026-02-03 11:08:13.592+00	t
9778	22.225	2026-02-03 11:08:28.68+00	t
9783	22.475	2026-02-03 11:08:43.74+00	t
9788	22.225	2026-02-03 11:08:58.8+00	t
9797	22.225	2026-02-03 11:09:25.961+00	t
9802	22.225	2026-02-03 11:09:41.073+00	t
9807	22.225	2026-02-03 11:09:56.132+00	t
9812	22.225	2026-02-03 11:10:11.217+00	t
9816	22.225	2026-02-03 11:10:23.291+00	t
9821	22.225	2026-02-03 11:10:38.376+00	t
9826	22.225	2026-02-03 11:10:53.462+00	t
9831	22.225	2026-02-03 11:11:08.547+00	t
9835	22.225	2026-02-03 11:11:20.62+00	t
9840	22.225	2026-02-03 11:11:35.732+00	t
9845	22.225	2026-02-03 11:11:50.868+00	t
9850	22.225	2026-02-03 11:12:05.953+00	t
9854	22.225	2026-02-03 11:12:18.027+00	t
9859	22.225	2026-02-03 11:12:33.112+00	t
9864	22.225	2026-02-03 11:12:48.224+00	t
9869	22.225	2026-02-03 11:13:03.36+00	t
9873	22.2	2026-02-03 11:13:15.408+00	t
9878	22.225	2026-02-03 11:13:30.519+00	t
9883	22.225	2026-02-03 11:13:45.604+00	t
9888	22.225	2026-02-03 11:14:00.715+00	t
9897	22.225	2026-02-03 11:14:27.848+00	t
9902	22.225	2026-02-03 11:14:42.959+00	t
9907	22.225	2026-02-03 11:14:58.045+00	t
10998	22.1	2026-02-04 03:14:41.285+00	t
11003	22.1	2026-02-04 03:14:56.369+00	t
11008	22.125	2026-02-04 03:15:11.405+00	t
11013	22.125	2026-02-04 03:15:26.49+00	t
11017	22.125	2026-02-04 03:15:38.538+00	t
11022	22.125	2026-02-04 03:15:53.573+00	t
11027	22.125	2026-02-04 03:16:08.634+00	t
11032	22.15	2026-02-04 03:16:23.717+00	t
11036	22.15	2026-02-04 03:16:35.811+00	t
11041	22.15	2026-02-04 03:16:50.918+00	t
11046	22.4	2026-02-04 03:17:06.047+00	t
11051	22.15	2026-02-04 03:17:21.153+00	t
11055	22.15	2026-02-04 03:17:33.248+00	t
11060	22.175	2026-02-04 03:17:48.405+00	t
11065	22.425	2026-02-04 03:18:03.44+00	t
11070	22.675	2026-02-04 03:18:18.574+00	t
11074	22.425	2026-02-04 03:18:30.622+00	t
11079	22.7	2026-02-04 03:18:45.706+00	t
11084	22.7	2026-02-04 03:19:00.813+00	t
11095	22.7	2026-02-04 03:19:34.06+00	t
11100	22.7	2026-02-04 03:19:49.167+00	t
11105	22.7	2026-02-04 03:20:04.298+00	t
11110	22.7	2026-02-04 03:20:19.43+00	t
11114	22.7	2026-02-04 03:20:31.499+00	t
11121	22.725	2026-02-04 03:20:52.605+00	t
11123	22.725	2026-02-04 03:20:58.629+00	t
11128	22.725	2026-02-04 03:21:13.69+00	t
11133	22.725	2026-02-04 03:21:28.75+00	t
11138	22.725	2026-02-04 03:21:43.859+00	t
11147	22.75	2026-02-04 03:22:11.062+00	t
11149	22.75	2026-02-04 03:22:17.085+00	t
11159	22.75	2026-02-04 03:22:47.297+00	t
11164	22.75	2026-02-04 03:23:02.426+00	t
11169	22.75	2026-02-04 03:23:17.533+00	t
11173	22.75	2026-02-04 03:23:29.628+00	t
11178	22.775	2026-02-04 03:23:44.734+00	t
11183	22.775	2026-02-04 03:23:59.838+00	t
11188	22.775	2026-02-04 03:24:14.946+00	t
11197	22.775	2026-02-04 03:24:42.145+00	t
11202	22.775	2026-02-04 03:24:57.276+00	t
11204	23.025	2026-02-04 03:25:03.323+00	t
11207	22.775	2026-02-04 03:25:12.383+00	t
11212	22.775	2026-02-04 03:25:27.487+00	t
11216	23.05	2026-02-04 03:25:39.584+00	t
11221	22.8	2026-02-04 03:25:54.767+00	t
11226	22.8	2026-02-04 03:26:09.852+00	t
11231	23.05	2026-02-04 03:26:24.935+00	t
11235	23.05	2026-02-04 03:26:37.032+00	t
11240	23.05	2026-02-04 03:26:52.114+00	t
11245	23.05	2026-02-04 03:27:07.246+00	t
11250	23.075	2026-02-04 03:27:22.33+00	t
11254	23.075	2026-02-04 03:27:34.379+00	t
11259	23.075	2026-02-04 03:27:49.487+00	t
11264	23.075	2026-02-04 03:28:04.522+00	t
11269	23.075	2026-02-04 03:28:19.607+00	t
11273	23.075	2026-02-04 03:28:31.654+00	t
9730	22.2	2026-02-03 11:06:03.971+00	t
9734	22.225	2026-02-03 11:06:16.02+00	t
9739	22.225	2026-02-03 11:06:31.08+00	t
9744	22.225	2026-02-03 11:06:46.141+00	t
9749	22.225	2026-02-03 11:07:01.252+00	t
9753	22.225	2026-02-03 11:07:13.325+00	t
9758	22.225	2026-02-03 11:07:28.411+00	t
9763	22.225	2026-02-03 11:07:43.472+00	t
9768	22.225	2026-02-03 11:07:58.531+00	t
9777	22.225	2026-02-03 11:08:25.692+00	t
9782	22.225	2026-02-03 11:08:40.753+00	t
9787	22.225	2026-02-03 11:08:55.813+00	t
9792	22.225	2026-02-03 11:09:10.874+00	t
9796	22.225	2026-02-03 11:09:22.973+00	t
9801	21.725	2026-02-03 11:09:38.034+00	t
9806	22.225	2026-02-03 11:09:53.121+00	t
9811	22.225	2026-02-03 11:10:08.206+00	t
9815	21.975	2026-02-03 11:10:20.254+00	t
9820	22.225	2026-02-03 11:10:35.338+00	t
9825	22.225	2026-02-03 11:10:50.425+00	t
9830	22.225	2026-02-03 11:11:05.534+00	t
9834	22.225	2026-02-03 11:11:17.609+00	t
9839	22.225	2026-02-03 11:11:32.745+00	t
9844	22.225	2026-02-03 11:11:47.83+00	t
9849	22.225	2026-02-03 11:12:02.916+00	t
9853	22.225	2026-02-03 11:12:14.989+00	t
9858	22.225	2026-02-03 11:12:30.101+00	t
9863	22.225	2026-02-03 11:12:45.237+00	t
9868	22.225	2026-02-03 11:13:00.322+00	t
9877	22.225	2026-02-03 11:13:27.481+00	t
9882	22.225	2026-02-03 11:13:42.592+00	t
9887	21.725	2026-02-03 11:13:57.728+00	t
9892	21.725	2026-02-03 11:14:12.763+00	t
9896	22.225	2026-02-03 11:14:24.837+00	t
9901	22.225	2026-02-03 11:14:39.921+00	t
9906	22.225	2026-02-03 11:14:55.008+00	t
9911	22.225	2026-02-03 11:15:10.094+00	t
11057	22.675	2026-02-04 03:17:39.295+00	t
11062	22.675	2026-02-04 03:17:54.404+00	t
11067	22.675	2026-02-04 03:18:09.464+00	t
11072	22.425	2026-02-04 03:18:24.598+00	t
11076	22.425	2026-02-04 03:18:36.647+00	t
11081	22.7	2026-02-04 03:18:51.755+00	t
11086	22.7	2026-02-04 03:19:06.86+00	t
11090	22.7	2026-02-04 03:19:18.979+00	t
11097	22.7	2026-02-04 03:19:40.107+00	t
11102	22.7	2026-02-04 03:19:55.215+00	t
11107	22.7	2026-02-04 03:20:10.345+00	t
11112	22.7	2026-02-04 03:20:25.453+00	t
11116	22.7	2026-02-04 03:20:37.546+00	t
11124	22.725	2026-02-04 03:21:01.667+00	t
11126	22.725	2026-02-04 03:21:07.665+00	t
11134	22.725	2026-02-04 03:21:31.788+00	t
11141	22.725	2026-02-04 03:21:52.92+00	t
11143	22.75	2026-02-04 03:21:58.943+00	t
11145	22.75	2026-02-04 03:22:04.989+00	t
11154	22.75	2026-02-04 03:22:32.19+00	t
11156	22.75	2026-02-04 03:22:38.237+00	t
11158	22.75	2026-02-04 03:22:44.31+00	t
11162	22.75	2026-02-04 03:22:56.38+00	t
11167	22.75	2026-02-04 03:23:11.51+00	t
11172	22.775	2026-02-04 03:23:26.59+00	t
11176	22.775	2026-02-04 03:23:38.711+00	t
11181	22.775	2026-02-04 03:23:53.792+00	t
11186	22.775	2026-02-04 03:24:08.922+00	t
11191	22.775	2026-02-04 03:24:24.029+00	t
11195	22.775	2026-02-04 03:24:36.122+00	t
11200	22.775	2026-02-04 03:24:51.229+00	t
11206	22.775	2026-02-04 03:25:09.346+00	t
11211	22.775	2026-02-04 03:25:24.477+00	t
11215	23.05	2026-02-04 03:25:36.597+00	t
11220	22.8	2026-02-04 03:25:51.731+00	t
11225	22.8	2026-02-04 03:26:06.816+00	t
11230	23.05	2026-02-04 03:26:21.949+00	t
11234	22.8	2026-02-04 03:26:33.994+00	t
11239	22.8	2026-02-04 03:26:49.128+00	t
11244	23.05	2026-02-04 03:27:04.21+00	t
11249	23.075	2026-02-04 03:27:19.293+00	t
11253	23.075	2026-02-04 03:27:31.341+00	t
11258	23.075	2026-02-04 03:27:46.45+00	t
11263	23.075	2026-02-04 03:28:01.535+00	t
11268	23.075	2026-02-04 03:28:16.57+00	t
11277	23.075	2026-02-04 03:28:43.727+00	t
11282	23.1	2026-02-04 03:28:58.811+00	t
11287	23.075	2026-02-04 03:29:13.871+00	t
11296	23.1	2026-02-04 03:29:40.956+00	t
11301	23.1	2026-02-04 03:29:56.065+00	t
11306	23.1	2026-02-04 03:30:11.15+00	t
11311	23.1	2026-02-04 03:30:26.188+00	t
11315	23.1	2026-02-04 03:30:38.238+00	t
11320	23.125	2026-02-04 03:30:53.321+00	t
11325	23.125	2026-02-04 03:31:08.406+00	t
11330	23.125	2026-02-04 03:31:23.49+00	t
11334	23.125	2026-02-04 03:31:35.538+00	t
11339	23.125	2026-02-04 03:31:50.622+00	t
11344	23.125	2026-02-04 03:32:05.657+00	t
11349	23.125	2026-02-04 03:32:20.764+00	t
11353	23.125	2026-02-04 03:32:32.861+00	t
11358	23.375	2026-02-04 03:32:47.995+00	t
11363	23.125	2026-02-04 03:33:03.076+00	t
11368	23.15	2026-02-04 03:33:18.163+00	t
11372	23.15	2026-02-04 03:33:30.212+00	t
11377	23.4	2026-02-04 03:33:45.322+00	t
11382	23.4	2026-02-04 03:34:00.407+00	t
11387	23.4	2026-02-04 03:34:15.494+00	t
11396	23.425	2026-02-04 03:34:42.631+00	t
11401	23.15	2026-02-04 03:34:57.72+00	t
11406	23.175	2026-02-04 03:35:12.758+00	t
11411	23.175	2026-02-04 03:35:27.822+00	t
11415	23.425	2026-02-04 03:35:39.895+00	t
11420	23.175	2026-02-04 03:35:54.933+00	t
11425	23.425	2026-02-04 03:36:10.091+00	t
11430	23.425	2026-02-04 03:36:25.178+00	t
11434	23.425	2026-02-04 03:36:37.229+00	t
11439	23.425	2026-02-04 03:36:52.267+00	t
11444	23.425	2026-02-04 03:37:07.357+00	t
11449	23.45	2026-02-04 03:37:22.394+00	t
11453	23.7	2026-02-04 03:37:34.446+00	t
11458	23.7	2026-02-04 03:37:49.629+00	t
11463	23.7	2026-02-04 03:38:04.716+00	t
11468	23.7	2026-02-04 03:38:19.851+00	t
11472	23.7	2026-02-04 03:38:31.948+00	t
11477	23.7	2026-02-04 03:38:47.132+00	t
11482	23.7	2026-02-04 03:39:02.219+00	t
11487	23.7	2026-02-04 03:39:17.305+00	t
11496	23.7	2026-02-04 03:39:44.489+00	t
11501	23.7	2026-02-04 03:39:59.575+00	t
11506	23.975	2026-02-04 03:40:14.71+00	t
11511	23.725	2026-02-04 03:40:29.845+00	t
11515	23.725	2026-02-04 03:40:41.945+00	t
11520	23.725	2026-02-04 03:40:57.03+00	t
11525	23.725	2026-02-04 03:41:12.117+00	t
11530	23.725	2026-02-04 03:41:27.205+00	t
11534	23.725	2026-02-04 03:41:39.254+00	t
11539	23.725	2026-02-04 03:41:54.39+00	t
11544	23.725	2026-02-04 03:42:09.525+00	t
9915	22.225	2026-02-03 11:15:22.168+00	t
9920	22.225	2026-02-03 11:15:37.228+00	t
9925	22.225	2026-02-03 11:15:52.315+00	t
9930	22.225	2026-02-03 11:16:07.4+00	t
9934	22.225	2026-02-03 11:16:19.45+00	t
9939	22.225	2026-02-03 11:16:34.511+00	t
9944	22.225	2026-02-03 11:16:49.619+00	t
9949	22.225	2026-02-03 11:17:04.73+00	t
9953	22.225	2026-02-03 11:17:16.805+00	t
9958	22.225	2026-02-03 11:17:31.89+00	t
9963	22.225	2026-02-03 11:17:46.975+00	t
9968	22.225	2026-02-03 11:18:02.035+00	t
9972	22.225	2026-02-03 11:18:14.133+00	t
9977	22.225	2026-02-03 11:18:29.167+00	t
9982	22.225	2026-02-03 11:18:44.252+00	t
9987	22.2	2026-02-03 11:18:59.312+00	t
9996	22.225	2026-02-03 11:19:26.497+00	t
10001	22.225	2026-02-03 11:19:41.585+00	t
10006	22.225	2026-02-03 11:19:56.623+00	t
10011	22.225	2026-02-03 11:20:11.712+00	t
10015	22.225	2026-02-03 11:20:23.761+00	t
10017	22.225	2026-02-03 11:20:29.787+00	t
10019	22.225	2026-02-03 11:20:35.811+00	t
10027	22.225	2026-02-03 11:20:59.934+00	t
10029	22.225	2026-02-03 11:21:05.959+00	t
10037	22.225	2026-02-03 11:21:30.057+00	t
10039	22.225	2026-02-03 11:21:36.131+00	t
10048	22.225	2026-02-03 11:22:03.244+00	t
10056	22.225	2026-02-03 11:22:27.344+00	t
10061	22.225	2026-02-03 11:22:42.405+00	t
10066	21.725	2026-02-03 11:22:57.49+00	t
10071	22.225	2026-02-03 11:23:12.577+00	t
10075	22.225	2026-02-03 11:23:24.626+00	t
10080	22.2	2026-02-03 11:23:39.714+00	t
10085	22.225	2026-02-03 11:23:54.799+00	t
10090	22.225	2026-02-03 11:24:09.908+00	t
10094	22.225	2026-02-03 11:24:21.958+00	t
10100	22.2	2026-02-03 11:24:40.132+00	t
10105	22.2	2026-02-03 11:24:55.24+00	t
10110	22.2	2026-02-03 11:25:10.33+00	t
10114	22.2	2026-02-03 11:25:22.379+00	t
10119	22.2	2026-02-03 11:25:37.418+00	t
10124	22.225	2026-02-03 11:25:52.506+00	t
10129	22.225	2026-02-03 11:26:07.541+00	t
10133	22.2	2026-02-03 11:26:19.638+00	t
10138	22.225	2026-02-03 11:26:34.748+00	t
10143	22.225	2026-02-03 11:26:49.786+00	t
10148	22.2	2026-02-03 11:27:04.847+00	t
10152	22.225	2026-02-03 11:27:16.994+00	t
10157	22.225	2026-02-03 11:27:32.079+00	t
10162	22.225	2026-02-03 11:27:47.166+00	t
10167	22.225	2026-02-03 11:28:02.254+00	t
10176	22.225	2026-02-03 11:28:29.365+00	t
10181	22.2	2026-02-03 11:28:44.424+00	t
10186	22.225	2026-02-03 11:28:59.513+00	t
10191	22.2	2026-02-03 11:29:14.552+00	t
10195	22.2	2026-02-03 11:29:26.602+00	t
10200	22.225	2026-02-03 11:29:41.69+00	t
10205	22.2	2026-02-03 11:29:56.727+00	t
10210	22.2	2026-02-03 11:30:11.815+00	t
10214	22.2	2026-02-03 11:30:23.867+00	t
10219	22.2	2026-02-03 11:30:38.904+00	t
10224	22.2	2026-02-03 11:30:53.993+00	t
10229	22.2	2026-02-03 11:31:09.031+00	t
10233	22.2	2026-02-03 11:31:21.082+00	t
10238	22.2	2026-02-03 11:31:36.17+00	t
10243	22.2	2026-02-03 11:31:51.209+00	t
10248	22.2	2026-02-03 11:32:06.297+00	t
10252	22.2	2026-02-03 11:32:18.348+00	t
10257	22.2	2026-02-03 11:32:33.385+00	t
10262	22.2	2026-02-03 11:32:48.475+00	t
10267	22.2	2026-02-03 11:33:03.512+00	t
10276	22.2	2026-02-03 11:33:30.651+00	t
10281	22.2	2026-02-03 11:33:45.69+00	t
10286	22.2	2026-02-03 11:34:00.778+00	t
10291	22.2	2026-02-03 11:34:15.817+00	t
10295	22.2	2026-02-03 11:34:27.867+00	t
10300	22.2	2026-02-03 11:34:42.956+00	t
10305	22.2	2026-02-03 11:34:57.994+00	t
10310	22.2	2026-02-03 11:35:13.083+00	t
10314	22.2	2026-02-03 11:35:25.133+00	t
10319	22.2	2026-02-03 11:35:40.171+00	t
10324	22.2	2026-02-03 11:35:55.26+00	t
10329	22.2	2026-02-03 11:36:10.299+00	t
10333	22.2	2026-02-03 11:36:22.349+00	t
10338	22.2	2026-02-03 11:36:37.438+00	t
10343	22.2	2026-02-03 11:36:52.475+00	t
10348	22.2	2026-02-03 11:37:07.561+00	t
10352	22.2	2026-02-03 11:37:19.684+00	t
10357	22.2	2026-02-03 11:37:34.77+00	t
10362	22.2	2026-02-03 11:37:49.906+00	t
10367	22.2	2026-02-03 11:38:04.944+00	t
10376	22.2	2026-02-03 11:38:32.083+00	t
10381	22.2	2026-02-03 11:38:47.122+00	t
10386	22.2	2026-02-03 11:39:02.21+00	t
10391	22.175	2026-02-03 11:39:17.248+00	t
10395	22.175	2026-02-03 11:39:29.298+00	t
10400	22.175	2026-02-03 11:39:44.388+00	t
10405	22.2	2026-02-03 11:39:59.425+00	t
10410	22.2	2026-02-03 11:40:14.515+00	t
10414	22.175	2026-02-03 11:40:26.564+00	t
10416	22.2	2026-02-03 11:40:32.59+00	t
10420	22.2	2026-02-03 11:40:44.64+00	t
10425	22.175	2026-02-03 11:40:59.679+00	t
10430	22.175	2026-02-03 11:41:14.767+00	t
10434	22.175	2026-02-03 11:41:26.818+00	t
10439	22.175	2026-02-03 11:41:41.857+00	t
10444	22.175	2026-02-03 11:41:56.945+00	t
10449	22.2	2026-02-03 11:42:11.982+00	t
10453	22.2	2026-02-03 11:42:24.033+00	t
10458	22.175	2026-02-03 11:42:39.123+00	t
10463	22.175	2026-02-03 11:42:54.16+00	t
10468	22.175	2026-02-03 11:43:09.249+00	t
10472	22.175	2026-02-03 11:43:21.299+00	t
10477	22.175	2026-02-03 11:43:36.338+00	t
10482	22.175	2026-02-03 11:43:51.426+00	t
10487	22.175	2026-02-03 11:44:06.465+00	t
10496	22.175	2026-02-03 11:44:33.604+00	t
10501	22.175	2026-02-03 11:44:48.642+00	t
10506	22.2	2026-02-03 11:45:03.731+00	t
10511	22.2	2026-02-03 11:45:18.769+00	t
10515	22.175	2026-02-03 11:45:30.819+00	t
10520	22.175	2026-02-03 11:45:45.908+00	t
10525	22.175	2026-02-03 11:46:00.946+00	t
10530	22.2	2026-02-03 11:46:16.034+00	t
10534	22.2	2026-02-03 11:46:28.085+00	t
10539	22.175	2026-02-03 11:46:43.123+00	t
10544	22.175	2026-02-03 11:46:58.212+00	t
10549	22.175	2026-02-03 11:47:13.25+00	t
10553	22.175	2026-02-03 11:47:25.301+00	t
10558	22.175	2026-02-03 11:47:40.39+00	t
10563	22.175	2026-02-03 11:47:55.428+00	t
10568	22.175	2026-02-03 11:48:10.516+00	t
10572	22.175	2026-02-03 11:48:22.567+00	t
10577	22.175	2026-02-03 11:48:37.604+00	t
10582	22.175	2026-02-03 11:48:52.694+00	t
9916	22.225	2026-02-03 11:15:25.155+00	t
9921	22.225	2026-02-03 11:15:40.266+00	t
9926	22.225	2026-02-03 11:15:55.326+00	t
9931	22.225	2026-02-03 11:16:10.387+00	t
9935	22.225	2026-02-03 11:16:22.487+00	t
9940	22.225	2026-02-03 11:16:37.521+00	t
9945	22.225	2026-02-03 11:16:52.657+00	t
9950	22.2	2026-02-03 11:17:07.742+00	t
9954	22.225	2026-02-03 11:17:19.842+00	t
9959	22.225	2026-02-03 11:17:34.902+00	t
9964	22.225	2026-02-03 11:17:49.961+00	t
9969	22.225	2026-02-03 11:18:05.047+00	t
9973	22.225	2026-02-03 11:18:17.12+00	t
9978	22.225	2026-02-03 11:18:32.205+00	t
9983	22.225	2026-02-03 11:18:47.289+00	t
9988	22.2	2026-02-03 11:19:02.35+00	t
9992	22.2	2026-02-03 11:19:14.448+00	t
9997	22.225	2026-02-03 11:19:29.535+00	t
10002	22.225	2026-02-03 11:19:44.572+00	t
10007	22.2	2026-02-03 11:19:59.661+00	t
10018	22.225	2026-02-03 11:20:32.774+00	t
10031	22.225	2026-02-03 11:21:11.984+00	t
10032	22.225	2026-02-03 11:21:15.021+00	t
10035	22.225	2026-02-03 11:21:24.058+00	t
10040	22.225	2026-02-03 11:21:39.119+00	t
10042	22.225	2026-02-03 11:21:45.169+00	t
10045	22.225	2026-02-03 11:21:54.181+00	t
10049	22.225	2026-02-03 11:22:06.232+00	t
10053	22.225	2026-02-03 11:22:18.282+00	t
10058	22.225	2026-02-03 11:22:33.343+00	t
10063	22.225	2026-02-03 11:22:48.429+00	t
10068	22.225	2026-02-03 11:23:03.515+00	t
10077	22.2	2026-02-03 11:23:30.651+00	t
10082	22.2	2026-02-03 11:23:45.738+00	t
10087	21.725	2026-02-03 11:24:00.822+00	t
10096	22.2	2026-02-03 11:24:28.032+00	t
10098	22.2	2026-02-03 11:24:34.106+00	t
10103	22.2	2026-02-03 11:24:49.193+00	t
10108	22.2	2026-02-03 11:25:04.304+00	t
10112	21.95	2026-02-03 11:25:16.354+00	t
10117	22.2	2026-02-03 11:25:31.393+00	t
10122	22.2	2026-02-03 11:25:46.481+00	t
10127	22.225	2026-02-03 11:26:01.517+00	t
10136	22.225	2026-02-03 11:26:28.698+00	t
10141	22.225	2026-02-03 11:26:43.76+00	t
10146	22.225	2026-02-03 11:26:58.822+00	t
10151	22.2	2026-02-03 11:27:13.958+00	t
10155	22.225	2026-02-03 11:27:26.005+00	t
10160	22.2	2026-02-03 11:27:41.091+00	t
10165	22.225	2026-02-03 11:27:56.179+00	t
10170	22.225	2026-02-03 11:28:11.266+00	t
10174	22.225	2026-02-03 11:28:23.365+00	t
10179	22.2	2026-02-03 11:28:38.4+00	t
10184	22.2	2026-02-03 11:28:53.488+00	t
10189	22.2	2026-02-03 11:29:08.526+00	t
10193	22.2	2026-02-03 11:29:20.576+00	t
10198	22.2	2026-02-03 11:29:35.666+00	t
10203	21.95	2026-02-03 11:29:50.702+00	t
10208	22.2	2026-02-03 11:30:05.791+00	t
10212	22.2	2026-02-03 11:30:17.84+00	t
10217	22.2	2026-02-03 11:30:32.879+00	t
10222	22.2	2026-02-03 11:30:47.967+00	t
10227	22.2	2026-02-03 11:31:03.006+00	t
10236	22.2	2026-02-03 11:31:30.145+00	t
10241	22.2	2026-02-03 11:31:45.183+00	t
10246	22.2	2026-02-03 11:32:00.272+00	t
10251	22.2	2026-02-03 11:32:15.31+00	t
10255	22.2	2026-02-03 11:32:27.36+00	t
10260	22.2	2026-02-03 11:32:42.449+00	t
10265	22.2	2026-02-03 11:32:57.487+00	t
10270	22.2	2026-02-03 11:33:12.575+00	t
10274	22.2	2026-02-03 11:33:24.626+00	t
10279	22.2	2026-02-03 11:33:39.664+00	t
10284	22.2	2026-02-03 11:33:54.754+00	t
10289	22.2	2026-02-03 11:34:09.791+00	t
10293	22.2	2026-02-03 11:34:21.842+00	t
10298	22.2	2026-02-03 11:34:36.93+00	t
10303	22.2	2026-02-03 11:34:51.969+00	t
10308	22.2	2026-02-03 11:35:07.057+00	t
10312	22.2	2026-02-03 11:35:19.108+00	t
10317	22.2	2026-02-03 11:35:34.146+00	t
10322	22.2	2026-02-03 11:35:49.235+00	t
10327	22.2	2026-02-03 11:36:04.272+00	t
10336	22.175	2026-02-03 11:36:31.413+00	t
10341	22.2	2026-02-03 11:36:46.45+00	t
10346	22.175	2026-02-03 11:37:01.513+00	t
10351	22.2	2026-02-03 11:37:16.647+00	t
10355	22.2	2026-02-03 11:37:28.745+00	t
10360	22.2	2026-02-03 11:37:43.88+00	t
10365	22.2	2026-02-03 11:37:58.919+00	t
10370	22.2	2026-02-03 11:38:14.007+00	t
10374	22.2	2026-02-03 11:38:26.058+00	t
10379	22.2	2026-02-03 11:38:41.095+00	t
10384	22.2	2026-02-03 11:38:56.185+00	t
10389	22.175	2026-02-03 11:39:11.222+00	t
10393	22.175	2026-02-03 11:39:23.273+00	t
10398	22.2	2026-02-03 11:39:38.362+00	t
10403	22.2	2026-02-03 11:39:53.4+00	t
10408	22.2	2026-02-03 11:40:08.488+00	t
10412	22.175	2026-02-03 11:40:20.539+00	t
10418	22.2	2026-02-03 11:40:38.615+00	t
10423	22.175	2026-02-03 11:40:53.654+00	t
10428	22.175	2026-02-03 11:41:08.742+00	t
10432	22.175	2026-02-03 11:41:20.793+00	t
10437	22.2	2026-02-03 11:41:35.83+00	t
10442	22.175	2026-02-03 11:41:50.92+00	t
10447	22.175	2026-02-03 11:42:05.958+00	t
10456	22.175	2026-02-03 11:42:33.097+00	t
10461	22.175	2026-02-03 11:42:48.135+00	t
10466	22.175	2026-02-03 11:43:03.224+00	t
10471	22.175	2026-02-03 11:43:18.262+00	t
10475	22.175	2026-02-03 11:43:30.312+00	t
10480	22.175	2026-02-03 11:43:45.401+00	t
10485	22.175	2026-02-03 11:44:00.439+00	t
10490	22.175	2026-02-03 11:44:15.528+00	t
10494	22.175	2026-02-03 11:44:27.578+00	t
10499	22.2	2026-02-03 11:44:42.617+00	t
10504	22.2	2026-02-03 11:44:57.705+00	t
10509	22.2	2026-02-03 11:45:12.743+00	t
10513	22.2	2026-02-03 11:45:24.793+00	t
10518	22.2	2026-02-03 11:45:39.883+00	t
10523	22.175	2026-02-03 11:45:54.92+00	t
10528	22.175	2026-02-03 11:46:10.01+00	t
10532	22.2	2026-02-03 11:46:22.059+00	t
10537	22.175	2026-02-03 11:46:37.098+00	t
10542	22.175	2026-02-03 11:46:52.186+00	t
10547	22.175	2026-02-03 11:47:07.225+00	t
10556	22.175	2026-02-03 11:47:34.364+00	t
10561	22.175	2026-02-03 11:47:49.402+00	t
10566	22.175	2026-02-03 11:48:04.491+00	t
10575	22.175	2026-02-03 11:48:31.579+00	t
10580	22.175	2026-02-03 11:48:46.668+00	t
10585	22.175	2026-02-03 11:49:01.706+00	t
10590	22.175	2026-02-03 11:49:16.795+00	t
10594	22.175	2026-02-03 11:49:28.846+00	t
10599	22.175	2026-02-03 11:49:43.884+00	t
9917	22.225	2026-02-03 11:15:28.166+00	t
9922	22.225	2026-02-03 11:15:43.253+00	t
9927	22.225	2026-02-03 11:15:58.364+00	t
9936	22.225	2026-02-03 11:16:25.474+00	t
9941	22.225	2026-02-03 11:16:40.559+00	t
9946	22.225	2026-02-03 11:16:55.695+00	t
9951	22.225	2026-02-03 11:17:10.78+00	t
9955	22.225	2026-02-03 11:17:22.83+00	t
9960	22.225	2026-02-03 11:17:37.939+00	t
9965	22.225	2026-02-03 11:17:52.972+00	t
9970	21.975	2026-02-03 11:18:08.058+00	t
9974	21.95	2026-02-03 11:18:20.131+00	t
9979	22.225	2026-02-03 11:18:35.191+00	t
9984	22.225	2026-02-03 11:18:50.277+00	t
9989	22.225	2026-02-03 11:19:05.338+00	t
9993	22.225	2026-02-03 11:19:17.484+00	t
9998	22.225	2026-02-03 11:19:32.522+00	t
10003	22.225	2026-02-03 11:19:47.61+00	t
10008	22.225	2026-02-03 11:20:02.649+00	t
10012	22.225	2026-02-03 11:20:14.699+00	t
10020	22.225	2026-02-03 11:20:38.799+00	t
10022	22.225	2026-02-03 11:20:44.847+00	t
10025	22.225	2026-02-03 11:20:53.86+00	t
10030	21.725	2026-02-03 11:21:08.948+00	t
10038	22.225	2026-02-03 11:21:33.094+00	t
10052	22.225	2026-02-03 11:22:15.295+00	t
10057	22.225	2026-02-03 11:22:30.332+00	t
10062	22.225	2026-02-03 11:22:45.443+00	t
10067	22.225	2026-02-03 11:23:00.477+00	t
10072	22.225	2026-02-03 11:23:15.564+00	t
10076	22.225	2026-02-03 11:23:27.664+00	t
10081	22.2	2026-02-03 11:23:42.701+00	t
10086	22.225	2026-02-03 11:23:57.812+00	t
10091	22.2	2026-02-03 11:24:12.945+00	t
10095	22.2	2026-02-03 11:24:24.995+00	t
10097	22.225	2026-02-03 11:24:31.068+00	t
10102	22.2	2026-02-03 11:24:46.156+00	t
10107	22.2	2026-02-03 11:25:01.266+00	t
10116	22.2	2026-02-03 11:25:28.405+00	t
10121	22.2	2026-02-03 11:25:43.443+00	t
10126	22.225	2026-02-03 11:25:58.506+00	t
10131	22.225	2026-02-03 11:26:13.589+00	t
10135	22.225	2026-02-03 11:26:25.711+00	t
10140	22.225	2026-02-03 11:26:40.774+00	t
10145	22.225	2026-02-03 11:26:55.835+00	t
10150	22.225	2026-02-03 11:27:10.921+00	t
10154	22.225	2026-02-03 11:27:22.994+00	t
10159	22.225	2026-02-03 11:27:38.105+00	t
10164	22.225	2026-02-03 11:27:53.191+00	t
10169	22.225	2026-02-03 11:28:08.279+00	t
10173	22.225	2026-02-03 11:28:20.329+00	t
10178	22.225	2026-02-03 11:28:35.413+00	t
10183	22.2	2026-02-03 11:28:50.449+00	t
10188	22.2	2026-02-03 11:29:05.539+00	t
10192	22.2	2026-02-03 11:29:17.59+00	t
10197	22.2	2026-02-03 11:29:32.627+00	t
10202	22.2	2026-02-03 11:29:47.714+00	t
10207	22.2	2026-02-03 11:30:02.752+00	t
10216	22.2	2026-02-03 11:30:29.891+00	t
10221	22.2	2026-02-03 11:30:44.93+00	t
10226	22.2	2026-02-03 11:31:00.018+00	t
10231	22.2	2026-02-03 11:31:15.056+00	t
10235	22.2	2026-02-03 11:31:27.107+00	t
10240	22.2	2026-02-03 11:31:42.196+00	t
10245	22.2	2026-02-03 11:31:57.233+00	t
10250	22.2	2026-02-03 11:32:12.322+00	t
10254	22.2	2026-02-03 11:32:24.373+00	t
10259	22.2	2026-02-03 11:32:39.411+00	t
10264	22.2	2026-02-03 11:32:54.5+00	t
10269	22.2	2026-02-03 11:33:09.539+00	t
10273	22.2	2026-02-03 11:33:21.588+00	t
10278	22.2	2026-02-03 11:33:36.677+00	t
10283	22.2	2026-02-03 11:33:51.715+00	t
10288	22.2	2026-02-03 11:34:06.804+00	t
10292	22.2	2026-02-03 11:34:18.854+00	t
10297	22.2	2026-02-03 11:34:33.893+00	t
10302	22.2	2026-02-03 11:34:48.981+00	t
10307	22.2	2026-02-03 11:35:04.02+00	t
10316	22.2	2026-02-03 11:35:31.159+00	t
10321	22.2	2026-02-03 11:35:46.196+00	t
10326	22.2	2026-02-03 11:36:01.286+00	t
10331	22.2	2026-02-03 11:36:16.323+00	t
10335	22.2	2026-02-03 11:36:28.374+00	t
10340	22.2	2026-02-03 11:36:43.463+00	t
10345	22.175	2026-02-03 11:36:58.502+00	t
10350	22.175	2026-02-03 11:37:13.61+00	t
10354	22.2	2026-02-03 11:37:25.757+00	t
10359	22.2	2026-02-03 11:37:40.844+00	t
10364	22.2	2026-02-03 11:37:55.931+00	t
10369	22.2	2026-02-03 11:38:10.969+00	t
10373	22.2	2026-02-03 11:38:23.02+00	t
10378	22.2	2026-02-03 11:38:38.109+00	t
10383	22.2	2026-02-03 11:38:53.147+00	t
10388	22.175	2026-02-03 11:39:08.235+00	t
10392	22.175	2026-02-03 11:39:20.286+00	t
10397	22.175	2026-02-03 11:39:35.324+00	t
10402	22.2	2026-02-03 11:39:50.412+00	t
10407	22.2	2026-02-03 11:40:05.451+00	t
10419	22.2	2026-02-03 11:40:41.603+00	t
10424	22.175	2026-02-03 11:40:56.691+00	t
10429	22.175	2026-02-03 11:41:11.73+00	t
10433	22.175	2026-02-03 11:41:23.78+00	t
10438	22.175	2026-02-03 11:41:38.869+00	t
10443	22.175	2026-02-03 11:41:53.906+00	t
10448	22.175	2026-02-03 11:42:08.996+00	t
10452	22.2	2026-02-03 11:42:21.046+00	t
10457	22.175	2026-02-03 11:42:36.084+00	t
10462	22.175	2026-02-03 11:42:51.173+00	t
10467	22.175	2026-02-03 11:43:06.211+00	t
10476	22.175	2026-02-03 11:43:33.351+00	t
10481	22.175	2026-02-03 11:43:48.388+00	t
10486	22.175	2026-02-03 11:44:03.477+00	t
10491	22.175	2026-02-03 11:44:18.515+00	t
10495	22.175	2026-02-03 11:44:30.566+00	t
10500	22.175	2026-02-03 11:44:45.654+00	t
10505	22.175	2026-02-03 11:45:00.693+00	t
10510	22.2	2026-02-03 11:45:15.781+00	t
10514	22.175	2026-02-03 11:45:27.832+00	t
10519	22.175	2026-02-03 11:45:42.871+00	t
10524	22.175	2026-02-03 11:45:57.959+00	t
10529	22.2	2026-02-03 11:46:12.996+00	t
10533	22.2	2026-02-03 11:46:25.047+00	t
10538	22.175	2026-02-03 11:46:40.136+00	t
10543	22.175	2026-02-03 11:46:55.174+00	t
10548	22.175	2026-02-03 11:47:10.262+00	t
10552	22.175	2026-02-03 11:47:22.314+00	t
10557	21.675	2026-02-03 11:47:37.352+00	t
10562	22.175	2026-02-03 11:47:52.44+00	t
10567	22.175	2026-02-03 11:48:07.479+00	t
10571	22.175	2026-02-03 11:48:19.529+00	t
10576	22.175	2026-02-03 11:48:34.618+00	t
10581	22.175	2026-02-03 11:48:49.656+00	t
10586	22.175	2026-02-03 11:49:04.745+00	t
10595	22.175	2026-02-03 11:49:31.833+00	t
10600	22.175	2026-02-03 11:49:46.921+00	t
10605	22.175	2026-02-03 11:50:01.96+00	t
9918	22.225	2026-02-03 11:15:31.204+00	t
9923	22.225	2026-02-03 11:15:46.29+00	t
9928	22.225	2026-02-03 11:16:01.351+00	t
9932	22.225	2026-02-03 11:16:13.426+00	t
9937	22.225	2026-02-03 11:16:28.485+00	t
9942	22.225	2026-02-03 11:16:43.57+00	t
9947	22.225	2026-02-03 11:16:58.682+00	t
9956	22.225	2026-02-03 11:17:25.842+00	t
9961	22.225	2026-02-03 11:17:40.927+00	t
9966	22.225	2026-02-03 11:17:56.01+00	t
9971	22.225	2026-02-03 11:18:11.095+00	t
9975	22.2	2026-02-03 11:18:23.169+00	t
9980	22.225	2026-02-03 11:18:38.203+00	t
9985	22.225	2026-02-03 11:18:53.288+00	t
9990	22.2	2026-02-03 11:19:08.375+00	t
9994	22.225	2026-02-03 11:19:20.472+00	t
9999	22.225	2026-02-03 11:19:35.559+00	t
10004	22.2	2026-02-03 11:19:50.598+00	t
10009	22.225	2026-02-03 11:20:05.686+00	t
10013	22.225	2026-02-03 11:20:17.736+00	t
10021	22.225	2026-02-03 11:20:41.81+00	t
10023	22.225	2026-02-03 11:20:47.834+00	t
10028	22.225	2026-02-03 11:21:02.922+00	t
10041	22.225	2026-02-03 11:21:42.131+00	t
10043	22.225	2026-02-03 11:21:48.156+00	t
10046	22.225	2026-02-03 11:21:57.219+00	t
10050	22.225	2026-02-03 11:22:09.271+00	t
10054	22.225	2026-02-03 11:22:21.319+00	t
10059	22.225	2026-02-03 11:22:36.38+00	t
10064	22.225	2026-02-03 11:22:51.466+00	t
10069	22.225	2026-02-03 11:23:06.502+00	t
10073	22.225	2026-02-03 11:23:18.602+00	t
10078	22.2	2026-02-03 11:23:33.688+00	t
10083	22.2	2026-02-03 11:23:48.775+00	t
10088	22.225	2026-02-03 11:24:03.859+00	t
10092	22.2	2026-02-03 11:24:15.933+00	t
10099	22.2	2026-02-03 11:24:37.093+00	t
10104	22.225	2026-02-03 11:24:52.229+00	t
10109	22.2	2026-02-03 11:25:07.291+00	t
10113	22.2	2026-02-03 11:25:19.342+00	t
10118	22.2	2026-02-03 11:25:34.43+00	t
10123	22.2	2026-02-03 11:25:49.469+00	t
10128	21.975	2026-02-03 11:26:04.554+00	t
10132	22.2	2026-02-03 11:26:16.6+00	t
10137	22.225	2026-02-03 11:26:31.71+00	t
10142	22.225	2026-02-03 11:26:46.799+00	t
10147	22.2	2026-02-03 11:27:01.86+00	t
10156	22.225	2026-02-03 11:27:29.042+00	t
10161	22.225	2026-02-03 11:27:44.129+00	t
10166	22.225	2026-02-03 11:27:59.216+00	t
10171	22.225	2026-02-03 11:28:14.305+00	t
10175	22.225	2026-02-03 11:28:26.353+00	t
10180	21.7	2026-02-03 11:28:41.437+00	t
10185	22.2	2026-02-03 11:28:56.475+00	t
10190	22.2	2026-02-03 11:29:11.564+00	t
10194	22.2	2026-02-03 11:29:23.615+00	t
10199	22.225	2026-02-03 11:29:38.652+00	t
10204	22.2	2026-02-03 11:29:53.739+00	t
10209	22.2	2026-02-03 11:30:08.777+00	t
10213	22.2	2026-02-03 11:30:20.828+00	t
10218	22.2	2026-02-03 11:30:35.916+00	t
10223	22.2	2026-02-03 11:30:50.955+00	t
10228	22.2	2026-02-03 11:31:06.043+00	t
10232	22.2	2026-02-03 11:31:18.094+00	t
10237	22.2	2026-02-03 11:31:33.133+00	t
10242	22.175	2026-02-03 11:31:48.221+00	t
10247	22.2	2026-02-03 11:32:03.258+00	t
10256	22.2	2026-02-03 11:32:30.399+00	t
10261	22.2	2026-02-03 11:32:45.436+00	t
10266	22.2	2026-02-03 11:33:00.525+00	t
10271	22.2	2026-02-03 11:33:15.563+00	t
10275	22.2	2026-02-03 11:33:27.614+00	t
10280	22.2	2026-02-03 11:33:42.702+00	t
10285	22.2	2026-02-03 11:33:57.741+00	t
10290	22.2	2026-02-03 11:34:12.829+00	t
10294	22.2	2026-02-03 11:34:24.88+00	t
10299	22.2	2026-02-03 11:34:39.918+00	t
10304	22.2	2026-02-03 11:34:55.007+00	t
10309	22.2	2026-02-03 11:35:10.044+00	t
10313	22.2	2026-02-03 11:35:22.095+00	t
10318	22.2	2026-02-03 11:35:37.184+00	t
10323	22.2	2026-02-03 11:35:52.223+00	t
10328	22.2	2026-02-03 11:36:07.311+00	t
10332	22.2	2026-02-03 11:36:19.362+00	t
1405	25.35	2026-01-30 02:16:54.497+00	f
1407	25.35	2026-01-30 02:17:00.568+00	f
1409	25.325	2026-01-30 02:17:06.639+00	f
1411	25.325	2026-01-30 02:17:12.709+00	f
1413	25.35	2026-01-30 02:17:18.779+00	f
1415	25.35	2026-01-30 02:17:24.801+00	f
1417	25.35	2026-01-30 02:17:30.871+00	f
1419	25.35	2026-01-30 02:17:36.895+00	f
1421	25.35	2026-01-30 02:17:42.964+00	f
1423	25.325	2026-01-30 02:17:49.035+00	f
1425	25.35	2026-01-30 02:17:55.105+00	f
1427	25.35	2026-01-30 02:18:01.175+00	f
1429	25.35	2026-01-30 02:18:07.247+00	f
1431	25.35	2026-01-30 02:18:13.269+00	f
1433	25.35	2026-01-30 02:18:19.34+00	f
1435	25.35	2026-01-30 02:18:25.411+00	f
1437	25.35	2026-01-30 02:18:31.433+00	f
1439	25.35	2026-01-30 02:18:37.504+00	f
1442	25.35	2026-01-30 02:18:46.61+00	f
1444	25.35	2026-01-30 02:18:52.634+00	f
1446	25.35	2026-01-30 02:18:58.703+00	f
1448	25.35	2026-01-30 02:19:04.774+00	f
1450	25.35	2026-01-30 02:19:10.798+00	f
1452	25.35	2026-01-30 02:19:16.867+00	f
1454	25.35	2026-01-30 02:19:22.938+00	f
1456	25.35	2026-01-30 02:19:28.962+00	f
1458	25.35	2026-01-30 02:19:35.031+00	f
1460	25.35	2026-01-30 02:19:41.102+00	f
1462	25.35	2026-01-30 02:19:47.126+00	f
1464	25.35	2026-01-30 02:19:53.195+00	f
1466	25.35	2026-01-30 02:19:59.266+00	f
1468	25.35	2026-01-30 02:20:05.289+00	f
1470	25.35	2026-01-30 02:20:11.358+00	f
1472	25.35	2026-01-30 02:20:17.43+00	f
1474	25.35	2026-01-30 02:20:23.453+00	f
1476	25.375	2026-01-30 02:20:29.522+00	f
1478	25.35	2026-01-30 02:20:35.592+00	f
1480	25.35	2026-01-30 02:20:41.662+00	f
1482	25.375	2026-01-30 02:20:47.733+00	f
1484	25.375	2026-01-30 02:20:53.803+00	f
1485	25.375	2026-01-30 02:20:56.838+00	f
1486	25.375	2026-01-30 02:20:59.873+00	f
1487	25.375	2026-01-30 02:21:02.908+00	f
1488	25.375	2026-01-30 02:21:05.943+00	f
1489	25.375	2026-01-30 02:21:08.977+00	f
1490	25.375	2026-01-30 02:21:12.012+00	f
1491	25.375	2026-01-30 02:21:15.047+00	f
1492	25.375	2026-01-30 02:21:18.083+00	f
1493	25.35	2026-01-30 02:21:21.069+00	f
1494	25.375	2026-01-30 02:21:24.105+00	f
1495	25.35	2026-01-30 02:21:27.139+00	f
1496	25.35	2026-01-30 02:21:30.175+00	f
9919	22.225	2026-02-03 11:15:34.241+00	t
9924	22.225	2026-02-03 11:15:49.328+00	t
9929	22.225	2026-02-03 11:16:04.363+00	t
9933	22.225	2026-02-03 11:16:16.412+00	t
9938	22.225	2026-02-03 11:16:31.523+00	t
9943	22.225	2026-02-03 11:16:46.607+00	t
9948	22.225	2026-02-03 11:17:01.693+00	t
9952	22.225	2026-02-03 11:17:13.818+00	t
9957	22.225	2026-02-03 11:17:28.853+00	t
9962	22.225	2026-02-03 11:17:43.937+00	t
9967	22.225	2026-02-03 11:17:59.047+00	t
9976	22.225	2026-02-03 11:18:26.156+00	t
9981	22.225	2026-02-03 11:18:41.214+00	t
9986	22.225	2026-02-03 11:18:56.325+00	t
9991	22.2	2026-02-03 11:19:11.411+00	t
9995	22.2	2026-02-03 11:19:23.51+00	t
10000	22.225	2026-02-03 11:19:38.547+00	t
10005	22.2	2026-02-03 11:19:53.635+00	t
10010	22.225	2026-02-03 11:20:08.674+00	t
10014	22.225	2026-02-03 11:20:20.724+00	t
10016	22.225	2026-02-03 11:20:26.749+00	t
10024	22.225	2026-02-03 11:20:50.873+00	t
10026	22.225	2026-02-03 11:20:56.897+00	t
10033	22.225	2026-02-03 11:21:18.009+00	t
10034	22.225	2026-02-03 11:21:21.019+00	t
10036	22.225	2026-02-03 11:21:27.046+00	t
10044	22.225	2026-02-03 11:21:51.194+00	t
10047	22.225	2026-02-03 11:22:00.207+00	t
10051	22.225	2026-02-03 11:22:12.257+00	t
10055	22.225	2026-02-03 11:22:24.306+00	t
10060	22.225	2026-02-03 11:22:39.418+00	t
10065	22.225	2026-02-03 11:22:54.453+00	t
10070	22.225	2026-02-03 11:23:09.539+00	t
10074	22.225	2026-02-03 11:23:21.588+00	t
10079	22.2	2026-02-03 11:23:36.676+00	t
10084	22.225	2026-02-03 11:23:51.811+00	t
10089	22.225	2026-02-03 11:24:06.87+00	t
10093	22.2	2026-02-03 11:24:18.97+00	t
10101	22.225	2026-02-03 11:24:43.118+00	t
10106	22.2	2026-02-03 11:24:58.278+00	t
10111	22.2	2026-02-03 11:25:13.317+00	t
10115	22.2	2026-02-03 11:25:25.367+00	t
10120	22.2	2026-02-03 11:25:40.456+00	t
10125	22.475	2026-02-03 11:25:55.494+00	t
10130	22.225	2026-02-03 11:26:10.552+00	t
10134	22.2	2026-02-03 11:26:22.674+00	t
10139	22.225	2026-02-03 11:26:37.735+00	t
10144	22.225	2026-02-03 11:26:52.797+00	t
10149	22.2	2026-02-03 11:27:07.884+00	t
10153	22.225	2026-02-03 11:27:19.982+00	t
10158	22.225	2026-02-03 11:27:35.066+00	t
10163	22.225	2026-02-03 11:27:50.154+00	t
10168	22.225	2026-02-03 11:28:05.241+00	t
10172	22.225	2026-02-03 11:28:17.291+00	t
10177	22.225	2026-02-03 11:28:32.376+00	t
10182	22.225	2026-02-03 11:28:47.463+00	t
10187	22.2	2026-02-03 11:29:02.5+00	t
10196	22.2	2026-02-03 11:29:29.64+00	t
10201	22.2	2026-02-03 11:29:44.677+00	t
10206	22.2	2026-02-03 11:29:59.764+00	t
10211	22.2	2026-02-03 11:30:14.803+00	t
10215	22.2	2026-02-03 11:30:26.853+00	t
10220	22.2	2026-02-03 11:30:41.942+00	t
10225	22.2	2026-02-03 11:30:56.98+00	t
10230	22.2	2026-02-03 11:31:12.069+00	t
10234	22.2	2026-02-03 11:31:24.119+00	t
10239	22.2	2026-02-03 11:31:39.158+00	t
10244	22.2	2026-02-03 11:31:54.246+00	t
10249	22.2	2026-02-03 11:32:09.284+00	t
10253	22.2	2026-02-03 11:32:21.335+00	t
10258	21.7	2026-02-03 11:32:36.424+00	t
10263	22.2	2026-02-03 11:32:51.461+00	t
10268	22.2	2026-02-03 11:33:06.551+00	t
10272	22.2	2026-02-03 11:33:18.602+00	t
10277	22.2	2026-02-03 11:33:33.639+00	t
10282	22.2	2026-02-03 11:33:48.728+00	t
10287	22.2	2026-02-03 11:34:03.766+00	t
10296	22.2	2026-02-03 11:34:30.905+00	t
10301	22.2	2026-02-03 11:34:45.944+00	t
10306	22.2	2026-02-03 11:35:01.032+00	t
10311	22.2	2026-02-03 11:35:16.069+00	t
10315	22.2	2026-02-03 11:35:28.12+00	t
10320	22.2	2026-02-03 11:35:43.21+00	t
10325	22.2	2026-02-03 11:35:58.247+00	t
1301	25.3	2026-01-30 02:11:39.079+00	f
1303	25.075	2026-01-30 02:11:45.101+00	f
1305	25.325	2026-01-30 02:11:51.173+00	f
1307	25.325	2026-01-30 02:11:57.244+00	f
1309	25.325	2026-01-30 02:12:03.266+00	f
1311	25.325	2026-01-30 02:12:09.338+00	f
1313	25.325	2026-01-30 02:12:15.408+00	f
1315	25.075	2026-01-30 02:12:21.431+00	f
1317	25.325	2026-01-30 02:12:27.501+00	f
1319	25.325	2026-01-30 02:12:33.571+00	f
1321	25.325	2026-01-30 02:12:39.593+00	f
1323	25.325	2026-01-30 02:12:45.665+00	f
1325	25.325	2026-01-30 02:12:51.735+00	f
1327	25.325	2026-01-30 02:12:57.806+00	f
1329	25.325	2026-01-30 02:13:03.876+00	f
1331	25.325	2026-01-30 02:13:09.946+00	f
1333	25.325	2026-01-30 02:13:16.016+00	f
1335	25.325	2026-01-30 02:13:22.087+00	f
1337	25.325	2026-01-30 02:13:28.157+00	f
1339	25.325	2026-01-30 02:13:34.227+00	f
1341	25.325	2026-01-30 02:13:40.297+00	f
1343	25.325	2026-01-30 02:13:46.368+00	f
1345	25.325	2026-01-30 02:13:52.437+00	f
1347	25.325	2026-01-30 02:13:58.508+00	f
1349	25.325	2026-01-30 02:14:04.578+00	f
1351	25.325	2026-01-30 02:14:10.647+00	f
1353	25.325	2026-01-30 02:14:16.717+00	f
1355	25.325	2026-01-30 02:14:22.788+00	f
1357	25.325	2026-01-30 02:14:28.857+00	f
1359	25.325	2026-01-30 02:14:34.928+00	f
1361	25.325	2026-01-30 02:14:40.998+00	f
1363	25.325	2026-01-30 02:14:47.067+00	f
1365	25.325	2026-01-30 02:14:53.139+00	f
1367	25.325	2026-01-30 02:14:59.208+00	f
1369	25.325	2026-01-30 02:15:05.277+00	f
1371	25.325	2026-01-30 02:15:11.349+00	f
1373	25.325	2026-01-30 02:15:17.419+00	f
1375	25.325	2026-01-30 02:15:23.489+00	f
1377	25.325	2026-01-30 02:15:29.56+00	f
1379	25.35	2026-01-30 02:15:35.63+00	f
1381	25.325	2026-01-30 02:15:41.702+00	f
1383	25.325	2026-01-30 02:15:47.726+00	f
1385	25.325	2026-01-30 02:15:53.797+00	f
1387	25.325	2026-01-30 02:15:59.866+00	f
1389	25.325	2026-01-30 02:16:05.937+00	f
1391	25.325	2026-01-30 02:16:12.007+00	f
1393	25.325	2026-01-30 02:16:18.076+00	f
1395	25.325	2026-01-30 02:16:24.147+00	f
1397	25.325	2026-01-30 02:16:30.218+00	f
1399	25.325	2026-01-30 02:16:36.287+00	f
1401	25.325	2026-01-30 02:16:42.358+00	f
1403	25.325	2026-01-30 02:16:48.428+00	f
1497	25.375	2026-01-30 02:21:33.162+00	f
1499	25.375	2026-01-30 02:21:39.232+00	f
1501	25.375	2026-01-30 02:21:45.301+00	f
1503	25.375	2026-01-30 02:21:51.373+00	f
2776	23.875	2026-01-30 08:40:49.132+00	t
2779	23.875	2026-01-30 08:40:58.205+00	t
2781	24.125	2026-01-30 08:41:04.265+00	t
2783	24.125	2026-01-30 08:41:10.362+00	t
2788	24.125	2026-01-30 08:41:25.459+00	t
2790	24.125	2026-01-30 08:41:31.482+00	t
2796	23.875	2026-01-30 08:41:49.627+00	t
2798	24.125	2026-01-30 08:41:55.723+00	t
2800	24.125	2026-01-30 08:42:01.748+00	t
2802	23.875	2026-01-30 08:42:07.807+00	t
2805	23.875	2026-01-30 08:42:16.915+00	t
2807	24.125	2026-01-30 08:42:23.011+00	t
2809	24.125	2026-01-30 08:42:29.035+00	t
2814	24.125	2026-01-30 08:42:44.17+00	t
2816	23.875	2026-01-30 08:42:50.265+00	t
2821	23.875	2026-01-30 08:43:05.398+00	t
2823	23.875	2026-01-30 08:43:11.459+00	t
2828	23.875	2026-01-30 08:43:26.628+00	t
2830	23.875	2026-01-30 08:43:32.652+00	t
2835	23.875	2026-01-30 08:43:47.787+00	t
2837	24.125	2026-01-30 08:43:53.847+00	t
2839	23.875	2026-01-30 08:43:59.907+00	t
2842	24.125	2026-01-30 08:44:09.015+00	t
2844	23.875	2026-01-30 08:44:15.04+00	t
2846	24.125	2026-01-30 08:44:21.1+00	t
2851	24.125	2026-01-30 08:44:36.27+00	t
2854	24.125	2026-01-30 08:44:45.344+00	t
2857	24.125	2026-01-30 08:44:54.417+00	t
2860	24.125	2026-01-30 08:45:03.525+00	t
2863	23.875	2026-01-30 08:45:12.527+00	t
2883	23.775	2026-02-02 05:54:44.387+00	f
2888	23.775	2026-02-02 05:54:59.515+00	f
2892	23.75	2026-02-02 05:55:11.655+00	f
2894	23.75	2026-02-02 05:55:17.702+00	f
2896	23.75	2026-02-02 05:55:23.749+00	f
2897	23.925	2026-02-02 05:59:59.234+00	f
2899	23.9	2026-02-02 06:00:05.312+00	f
2905	23.675	2026-02-02 06:00:26.204+00	f
2913	23.65	2026-02-02 06:00:50.395+00	f
2924	23.4	2026-02-02 06:01:30.414+00	f
2932	23.875	2026-02-02 06:01:54.642+00	f
2937	23.4	2026-02-02 06:02:09.811+00	f
2941	23.625	2026-02-02 06:02:21.947+00	f
2946	23.4	2026-02-02 06:02:37.119+00	f
2951	23.625	2026-02-02 06:02:52.297+00	f
2956	23.375	2026-02-02 06:03:07.469+00	f
2960	23.625	2026-02-02 06:03:19.61+00	f
2965	23.65	2026-02-02 06:03:34.792+00	f
2972	23.625	2026-02-02 06:04:00.016+00	f
2977	23.375	2026-02-02 06:04:29.402+00	f
2984	23.375	2026-02-02 06:04:50.549+00	f
2989	23.375	2026-02-02 06:05:05.721+00	f
2993	23.625	2026-02-02 06:05:17.857+00	f
2998	23.625	2026-02-02 06:05:33.026+00	f
3003	23.375	2026-02-02 06:05:48.197+00	f
3008	23.9	2026-02-02 06:06:03.366+00	f
3012	23.625	2026-02-02 06:06:15.509+00	f
3017	23.65	2026-02-02 06:06:30.639+00	f
3022	23.9	2026-02-02 06:06:45.767+00	f
3291	24.4	2026-02-02 06:37:46.781+00	f
3387	24.125	2026-02-02 06:42:58.715+00	f
3391	24.125	2026-02-02 06:43:01.41+00	f
3395	24.125	2026-02-02 06:43:11.305+00	f
3399	24.1	2026-02-02 06:43:23.448+00	f
3403	24.1	2026-02-02 06:43:35.593+00	f
3407	24.1	2026-02-02 06:43:47.687+00	f
3411	24.075	2026-02-02 06:43:59.83+00	f
3415	24.075	2026-02-02 06:44:11.975+00	f
3419	24.075	2026-02-02 06:44:24.119+00	f
3423	24.075	2026-02-02 06:44:36.264+00	f
3427	24.075	2026-02-02 06:44:48.409+00	f
3431	24.075	2026-02-02 06:45:00.553+00	f
3435	24.075	2026-02-02 06:45:12.881+00	f
3439	24.075	2026-02-02 06:45:24.842+00	f
3443	24.075	2026-02-02 06:45:36.985+00	f
3447	24.075	2026-02-02 06:45:49.13+00	f
3451	24.05	2026-02-02 06:46:02.695+00	f
3455	24.05	2026-02-02 06:46:13.418+00	f
3458	24.05	2026-02-02 06:46:23.287+00	f
3462	24.05	2026-02-02 06:46:34.67+00	f
3466	24.05	2026-02-02 06:46:46.814+00	f
3470	24.05	2026-02-02 06:47:00.819+00	f
3474	24.025	2026-02-02 06:47:11.101+00	f
3478	24.025	2026-02-02 06:47:23.152+00	f
3482	24.025	2026-02-02 06:47:35.203+00	f
3486	24.025	2026-02-02 06:47:47.3+00	f
3489	24.025	2026-02-02 06:47:56.407+00	f
3492	24.025	2026-02-02 06:48:05.516+00	f
3495	24.025	2026-02-02 06:48:14.702+00	f
3499	23.775	2026-02-02 06:48:35.516+00	f
3503	24.0	2026-02-02 06:48:47.34+00	f
3506	24.0	2026-02-02 06:48:51.754+00	f
3510	24.0	2026-02-02 06:49:03.01+00	f
3513	23.75	2026-02-02 06:49:13.699+00	f
3517	24.0	2026-02-02 06:49:24.346+00	f
3521	23.75	2026-02-02 06:49:36.406+00	f
3525	23.75	2026-02-02 06:49:48.55+00	f
3529	23.75	2026-02-02 06:50:00.696+00	f
3533	23.725	2026-02-02 06:50:12.794+00	f
3537	23.725	2026-02-02 06:50:24.891+00	f
3541	23.975	2026-02-02 06:50:39.815+00	f
3545	23.725	2026-02-02 06:50:49.181+00	f
3549	23.975	2026-02-02 06:51:01.275+00	f
3553	23.975	2026-02-02 06:51:13.395+00	f
3557	23.975	2026-02-02 06:51:25.442+00	f
3560	23.975	2026-02-02 06:51:34.458+00	f
3566	23.975	2026-02-02 06:51:52.522+00	f
3570	23.975	2026-02-02 06:52:04.57+00	f
3574	23.975	2026-02-02 06:52:17.513+00	f
3578	23.975	2026-02-02 06:52:28.664+00	f
3582	23.975	2026-02-02 06:52:43.515+00	f
3586	23.975	2026-02-02 06:53:02.713+00	f
3589	23.975	2026-02-02 06:53:07.75+00	f
3593	23.95	2026-02-02 06:53:19.843+00	f
3597	23.7	2026-02-02 06:53:32.036+00	f
3601	23.7	2026-02-02 06:53:44.123+00	f
3605	23.95	2026-02-02 06:53:56.263+00	f
3610	23.95	2026-02-02 06:54:17.45+00	f
3612	23.95	2026-02-02 06:54:23.492+00	f
3616	23.95	2026-02-02 06:54:35.541+00	f
3617	23.95	2026-02-02 06:54:38.585+00	f
3622	23.95	2026-02-02 06:54:53.621+00	f
3628	23.7	2026-02-02 06:55:11.764+00	f
3633	23.7	2026-02-02 06:55:46.5+00	f
3638	23.95	2026-02-02 06:56:01.582+00	f
3642	23.95	2026-02-02 06:56:14.758+00	f
3646	23.95	2026-02-02 06:56:25.85+00	f
3650	23.7	2026-02-02 06:56:37.987+00	f
3654	23.95	2026-02-02 06:56:50.123+00	f
3658	23.7	2026-02-02 06:57:02.26+00	f
3662	23.975	2026-02-02 06:57:15.47+00	f
3666	23.975	2026-02-02 06:57:26.543+00	f
1498	25.375	2026-01-30 02:21:36.197+00	f
1500	25.375	2026-01-30 02:21:42.267+00	f
1502	25.375	2026-01-30 02:21:48.337+00	f
1504	25.525	2026-01-30 03:50:16.809+00	t
1505	0.0	2026-01-30 07:13:15.712+00	t
1506	0.0	2026-01-30 07:13:15.712+00	t
1507	25.425	2026-01-30 07:26:21.668+00	t
1508	25.425	2026-01-30 07:26:27.496+00	t
1509	25.425	2026-01-30 07:26:29.983+00	t
1510	25.4	2026-01-30 07:26:35.705+00	t
1511	25.4	2026-01-30 07:26:38.785+00	t
1512	25.4	2026-01-30 07:26:42.886+00	t
1513	25.4	2026-01-30 07:26:44.771+00	t
1514	25.4	2026-01-30 07:26:46.851+00	t
1515	25.4	2026-01-30 07:26:48.97+00	t
1516	25.4	2026-01-30 07:26:50.977+00	t
1517	25.375	2026-01-30 07:26:52.836+00	t
1518	25.375	2026-01-30 07:26:55.191+00	t
1519	25.4	2026-01-30 07:26:58.239+00	t
1520	25.375	2026-01-30 07:27:01.286+00	t
1521	25.4	2026-01-30 07:27:04.333+00	t
1522	25.4	2026-01-30 07:27:08.682+00	t
1523	25.4	2026-01-30 07:27:10.429+00	t
1524	25.425	2026-01-30 07:27:13.405+00	t
1525	25.45	2026-01-30 07:27:16.416+00	t
1526	25.475	2026-01-30 07:27:19.464+00	t
1527	25.5	2026-01-30 07:27:22.44+00	t
1528	25.525	2026-01-30 07:27:25.489+00	t
1529	25.55	2026-01-30 07:27:28.466+00	t
1530	25.575	2026-01-30 07:27:31.478+00	t
1531	25.575	2026-01-30 07:27:34.527+00	t
1532	25.575	2026-01-30 07:27:37.502+00	t
1533	25.575	2026-01-30 07:27:40.55+00	t
1534	25.325	2026-01-30 07:27:43.561+00	t
1535	25.575	2026-01-30 07:27:46.61+00	t
1536	25.325	2026-01-30 07:27:49.657+00	t
1537	25.575	2026-01-30 07:27:52.704+00	t
1538	25.575	2026-01-30 07:27:55.751+00	t
1539	25.575	2026-01-30 07:27:58.798+00	t
1540	25.575	2026-01-30 07:28:01.846+00	t
1541	25.575	2026-01-30 07:28:04.822+00	t
1542	25.575	2026-01-30 07:28:07.87+00	t
1543	25.325	2026-01-30 07:28:10.917+00	t
1544	25.55	2026-01-30 07:28:13.965+00	t
1545	25.55	2026-01-30 07:28:17.012+00	t
1546	25.55	2026-01-30 07:28:20.868+00	t
1547	25.55	2026-01-30 07:28:23.108+00	t
1548	25.525	2026-01-30 07:28:26.156+00	t
1549	25.525	2026-01-30 07:28:29.203+00	t
1550	25.275	2026-01-30 07:28:32.251+00	t
1551	25.525	2026-01-30 07:28:35.297+00	t
1552	25.525	2026-01-30 07:28:38.344+00	t
1553	25.25	2026-01-30 07:28:41.391+00	t
1554	25.25	2026-01-30 07:28:44.437+00	t
1555	25.5	2026-01-30 07:28:47.485+00	t
1556	25.475	2026-01-30 07:28:50.533+00	t
1557	25.475	2026-01-30 07:28:53.582+00	t
1558	25.475	2026-01-30 07:28:56.558+00	t
1559	25.475	2026-01-30 07:28:59.605+00	t
1560	25.475	2026-01-30 07:29:02.653+00	t
1561	25.475	2026-01-30 07:29:05.702+00	t
1562	25.475	2026-01-30 07:29:08.713+00	t
1563	25.25	2026-01-30 07:29:11.725+00	t
1564	25.275	2026-01-30 07:29:14.773+00	t
1565	25.3	2026-01-30 07:29:17.822+00	t
1566	25.325	2026-01-30 07:29:20.798+00	t
1567	25.375	2026-01-30 07:29:23.846+00	t
1568	25.65	2026-01-30 07:29:26.822+00	t
1569	25.15	2026-01-30 07:29:29.834+00	t
1570	25.65	2026-01-30 07:29:32.846+00	t
1571	25.675	2026-01-30 07:29:35.894+00	t
1572	25.425	2026-01-30 07:29:38.906+00	t
1573	25.425	2026-01-30 07:29:41.917+00	t
1574	25.4	2026-01-30 07:29:44.965+00	t
1575	25.4	2026-01-30 07:29:47.941+00	t
1576	25.4	2026-01-30 07:29:50.952+00	t
1577	25.4	2026-01-30 07:29:54+00	t
1578	25.65	2026-01-30 07:29:57.049+00	t
1579	25.375	2026-01-30 07:30:00.096+00	t
1580	25.625	2026-01-30 07:30:03.072+00	t
1581	25.375	2026-01-30 07:30:06.12+00	t
1582	25.6	2026-01-30 07:30:09.097+00	t
1583	25.6	2026-01-30 07:30:12.146+00	t
1584	25.6	2026-01-30 07:30:15.122+00	t
1585	25.6	2026-01-30 07:30:18.169+00	t
1586	25.325	2026-01-30 07:30:21.271+00	t
1587	25.075	2026-01-30 07:30:24.263+00	t
1588	25.325	2026-01-30 07:30:27.311+00	t
1589	25.3	2026-01-30 07:30:30.287+00	t
1590	25.3	2026-01-30 07:30:33.334+00	t
1591	25.525	2026-01-30 07:30:36.381+00	t
1592	25.025	2026-01-30 07:30:39.428+00	t
1593	25.525	2026-01-30 07:30:42.476+00	t
1594	25.5	2026-01-30 07:30:45.452+00	t
1595	25.0	2026-01-30 07:30:48.499+00	t
1596	24.975	2026-01-30 07:30:51.546+00	t
1597	24.975	2026-01-30 07:30:54.594+00	t
1598	25.225	2026-01-30 07:30:57.57+00	t
1599	24.975	2026-01-30 07:31:00.618+00	t
1600	24.95	2026-01-30 07:31:03.594+00	t
1601	25.2	2026-01-30 07:31:06.642+00	t
1602	25.2	2026-01-30 07:31:09.69+00	t
1603	24.95	2026-01-30 07:31:12.738+00	t
1604	24.95	2026-01-30 07:31:15.786+00	t
1605	25.175	2026-01-30 07:31:18.764+00	t
1606	24.925	2026-01-30 07:31:21.812+00	t
1607	24.925	2026-01-30 07:31:24.787+00	t
1608	24.9	2026-01-30 07:31:27.835+00	t
1609	24.9	2026-01-30 07:31:30.811+00	t
1610	24.9	2026-01-30 07:31:33.86+00	t
1611	24.9	2026-01-30 07:31:36.835+00	t
1612	24.9	2026-01-30 07:31:39.882+00	t
1613	24.875	2026-01-30 07:31:42.894+00	t
1614	24.875	2026-01-30 07:31:45.942+00	t
1615	24.875	2026-01-30 07:31:48.989+00	t
1616	25.1	2026-01-30 07:31:52.036+00	t
1617	25.1	2026-01-30 07:31:55.083+00	t
1618	24.85	2026-01-30 07:31:58.13+00	t
1619	24.85	2026-01-30 07:32:01.178+00	t
1620	24.85	2026-01-30 07:32:04.154+00	t
1621	24.85	2026-01-30 07:32:07.201+00	t
1622	25.075	2026-01-30 07:32:10.248+00	t
1623	24.825	2026-01-30 07:32:13.295+00	t
1624	24.825	2026-01-30 07:32:16.342+00	t
1625	24.825	2026-01-30 07:32:19.39+00	t
1626	24.825	2026-01-30 07:32:22.366+00	t
1627	24.825	2026-01-30 07:32:25.413+00	t
1628	24.8	2026-01-30 07:32:28.46+00	t
1629	24.8	2026-01-30 07:32:31.507+00	t
1630	24.8	2026-01-30 07:32:34.555+00	t
1631	24.8	2026-01-30 07:32:37.603+00	t
1632	24.8	2026-01-30 07:32:40.651+00	t
1633	24.8	2026-01-30 07:32:43.698+00	t
1634	24.775	2026-01-30 07:32:46.745+00	t
1635	24.775	2026-01-30 07:32:49.793+00	t
1636	24.775	2026-01-30 07:32:52.84+00	t
1637	24.775	2026-01-30 07:32:55.887+00	t
1638	24.775	2026-01-30 07:32:58.934+00	t
1639	24.75	2026-01-30 07:33:01.981+00	t
1640	24.75	2026-01-30 07:33:05.029+00	t
1641	24.75	2026-01-30 07:33:08.913+00	t
1642	24.75	2026-01-30 07:33:11.051+00	t
1643	24.75	2026-01-30 07:33:14.098+00	t
1644	24.75	2026-01-30 07:33:17.145+00	t
1645	24.75	2026-01-30 07:33:20.193+00	t
1646	24.725	2026-01-30 07:33:23.168+00	t
1647	24.725	2026-01-30 07:33:26.215+00	t
1648	24.725	2026-01-30 07:33:29.262+00	t
1649	24.725	2026-01-30 07:33:32.309+00	t
1650	24.725	2026-01-30 07:33:35.357+00	t
1651	24.725	2026-01-30 07:33:38.332+00	t
1652	24.725	2026-01-30 07:33:41.379+00	t
1653	24.725	2026-01-30 07:33:44.426+00	t
1654	24.725	2026-01-30 07:33:47.473+00	t
1655	24.725	2026-01-30 07:33:50.521+00	t
1656	24.725	2026-01-30 07:33:53.496+00	t
1657	24.7	2026-01-30 07:33:56.543+00	t
1658	24.7	2026-01-30 07:33:59.59+00	t
1659	24.7	2026-01-30 07:34:02.637+00	t
1660	24.7	2026-01-30 07:34:05.685+00	t
1661	24.7	2026-01-30 07:34:08.733+00	t
1662	24.7	2026-01-30 07:34:11.781+00	t
1663	24.7	2026-01-30 07:34:14.829+00	t
1664	24.7	2026-01-30 07:34:17.876+00	t
1665	24.7	2026-01-30 07:34:20.923+00	t
1666	24.7	2026-01-30 07:34:23.971+00	t
1667	24.7	2026-01-30 07:34:27.019+00	t
1668	24.7	2026-01-30 07:34:30.068+00	t
1669	24.675	2026-01-30 07:34:33.116+00	t
1670	24.675	2026-01-30 07:34:38.604+00	t
1671	24.675	2026-01-30 07:34:39.14+00	t
1672	24.675	2026-01-30 07:34:42.188+00	t
1673	24.675	2026-01-30 07:34:45.235+00	t
1674	24.675	2026-01-30 07:34:48.211+00	t
1675	24.675	2026-01-30 07:34:51.258+00	t
1676	24.675	2026-01-30 07:34:54.305+00	t
1677	24.65	2026-01-30 07:34:57.352+00	t
1678	24.675	2026-01-30 07:35:00.4+00	t
1679	24.65	2026-01-30 07:35:03.447+00	t
1680	24.65	2026-01-30 07:35:06.425+00	t
1681	24.65	2026-01-30 07:35:09.473+00	t
1682	24.65	2026-01-30 07:35:12.521+00	t
1683	24.65	2026-01-30 07:35:15.569+00	t
1684	24.65	2026-01-30 07:35:18.617+00	t
1685	24.65	2026-01-30 07:35:21.665+00	t
1686	24.65	2026-01-30 07:35:24.712+00	t
1687	24.65	2026-01-30 07:35:27.759+00	t
1688	24.65	2026-01-30 07:35:30.806+00	t
1689	24.65	2026-01-30 07:35:33.852+00	t
1690	24.65	2026-01-30 07:35:36.899+00	t
1691	24.65	2026-01-30 07:35:39.947+00	t
1692	24.65	2026-01-30 07:35:42.924+00	t
1693	24.675	2026-01-30 07:35:45.972+00	t
1694	24.7	2026-01-30 07:35:49.02+00	t
1695	24.75	2026-01-30 07:35:51.996+00	t
1696	24.8	2026-01-30 07:35:55.007+00	t
1697	24.875	2026-01-30 07:35:58.055+00	t
1698	24.95	2026-01-30 07:36:01.031+00	t
1699	25.0	2026-01-30 07:36:04.042+00	t
1700	25.05	2026-01-30 07:36:07.09+00	t
1701	25.1	2026-01-30 07:36:10.138+00	t
1702	25.425	2026-01-30 07:36:13.15+00	t
1703	25.475	2026-01-30 07:36:16.161+00	t
1704	25.525	2026-01-30 07:36:19.672+00	t
1705	25.575	2026-01-30 07:36:22.221+00	t
1706	25.6	2026-01-30 07:36:25.233+00	t
1707	25.6	2026-01-30 07:36:28.244+00	t
1708	25.6	2026-01-30 07:36:31.293+00	t
1709	25.6	2026-01-30 07:36:34.341+00	t
1710	25.6	2026-01-30 07:36:37.317+00	t
1711	25.6	2026-01-30 07:36:40.328+00	t
1712	25.575	2026-01-30 07:36:43.376+00	t
1713	25.575	2026-01-30 07:36:46.388+00	t
1714	25.575	2026-01-30 07:36:50.043+00	t
1715	25.55	2026-01-30 07:36:52.412+00	t
1716	25.55	2026-01-30 07:36:55.46+00	t
1717	25.525	2026-01-30 07:36:58.437+00	t
1718	25.525	2026-01-30 07:37:01.448+00	t
1719	25.5	2026-01-30 07:37:04.46+00	t
1720	25.5	2026-01-30 07:37:07.508+00	t
1721	25.475	2026-01-30 07:37:10.484+00	t
1722	25.475	2026-01-30 07:37:13.532+00	t
1723	25.45	2026-01-30 07:37:16.509+00	t
1724	25.425	2026-01-30 07:37:19.52+00	t
1725	25.425	2026-01-30 07:37:22.532+00	t
1726	25.65	2026-01-30 07:37:25.58+00	t
1727	25.625	2026-01-30 07:37:28.592+00	t
1728	25.6	2026-01-30 07:37:31.604+00	t
1729	25.35	2026-01-30 07:37:34.653+00	t
1730	25.575	2026-01-30 07:37:37.7+00	t
1731	25.825	2026-01-30 07:37:40.677+00	t
1732	25.3	2026-01-30 07:37:43.725+00	t
1733	25.275	2026-01-30 07:37:46.703+00	t
1734	25.275	2026-01-30 07:37:49.751+00	t
1735	25.25	2026-01-30 07:37:52.727+00	t
1736	25.225	2026-01-30 07:37:57.067+00	t
1737	25.225	2026-01-30 07:37:58.821+00	t
1738	25.225	2026-01-30 07:38:01.797+00	t
1739	25.2	2026-01-30 07:38:04.846+00	t
1740	25.175	2026-01-30 07:38:07.822+00	t
1741	25.175	2026-01-30 07:38:10.869+00	t
1742	25.15	2026-01-30 07:38:13.845+00	t
1743	25.125	2026-01-30 07:38:16.892+00	t
1744	25.125	2026-01-30 07:38:19.939+00	t
1745	25.1	2026-01-30 07:38:22.985+00	t
1746	25.1	2026-01-30 07:38:26.033+00	t
1747	25.075	2026-01-30 07:38:29.009+00	t
1748	25.075	2026-01-30 07:38:32.057+00	t
1749	25.05	2026-01-30 07:38:35.033+00	t
1750	25.05	2026-01-30 07:38:38.082+00	t
1751	25.05	2026-01-30 07:38:41.058+00	t
1752	25.025	2026-01-30 07:38:44.105+00	t
1753	25.025	2026-01-30 07:38:47.152+00	t
1754	25.0	2026-01-30 07:38:50.164+00	t
1755	24.975	2026-01-30 07:38:53.212+00	t
1756	24.975	2026-01-30 07:38:56.259+00	t
1757	24.975	2026-01-30 07:38:59.306+00	t
1758	24.95	2026-01-30 07:39:02.353+00	t
1759	24.95	2026-01-30 07:39:05.4+00	t
1760	24.95	2026-01-30 07:39:08.448+00	t
1761	24.925	2026-01-30 07:39:11.424+00	t
1762	24.925	2026-01-30 07:39:14.471+00	t
1763	24.925	2026-01-30 07:39:17.518+00	t
1764	24.9	2026-01-30 07:39:20.565+00	t
1765	24.9	2026-01-30 07:39:23.577+00	t
1766	24.9	2026-01-30 07:39:26.624+00	t
1767	24.875	2026-01-30 07:39:29.671+00	t
1768	24.875	2026-01-30 07:39:32.718+00	t
1769	24.875	2026-01-30 07:39:35.765+00	t
1770	24.85	2026-01-30 07:39:38.812+00	t
1771	24.6	2026-01-30 07:39:43.558+00	t
1772	24.6	2026-01-30 07:39:44.908+00	t
1773	24.6	2026-01-30 07:39:47.956+00	t
1774	24.825	2026-01-30 07:39:51.003+00	t
1775	24.825	2026-01-30 07:39:54.049+00	t
1776	24.325	2026-01-30 07:39:57.334+00	t
1777	24.575	2026-01-30 07:40:00.143+00	t
1778	24.55	2026-01-30 07:40:03.19+00	t
1779	24.55	2026-01-30 07:40:06.238+00	t
1780	24.55	2026-01-30 07:40:09.286+00	t
1781	24.525	2026-01-30 07:40:12.335+00	t
1782	24.525	2026-01-30 07:40:15.312+00	t
1783	24.275	2026-01-30 07:40:18.359+00	t
1784	24.525	2026-01-30 07:40:21.407+00	t
1785	24.525	2026-01-30 07:40:24.384+00	t
1786	24.525	2026-01-30 07:40:27.432+00	t
1787	24.5	2026-01-30 07:40:30.478+00	t
1788	24.25	2026-01-30 07:40:33.524+00	t
1789	24.25	2026-01-30 07:40:36.571+00	t
1790	24.25	2026-01-30 07:40:39.619+00	t
1791	24.475	2026-01-30 07:40:42.668+00	t
1792	24.225	2026-01-30 07:40:45.716+00	t
1793	24.225	2026-01-30 07:40:48.692+00	t
1794	24.475	2026-01-30 07:40:51.739+00	t
1795	24.225	2026-01-30 07:40:54.787+00	t
1796	24.225	2026-01-30 07:40:57.835+00	t
1797	24.225	2026-01-30 07:41:00.811+00	t
1798	24.225	2026-01-30 07:41:03.858+00	t
1799	24.45	2026-01-30 07:41:06.906+00	t
1800	24.2	2026-01-30 07:41:09.882+00	t
1801	24.2	2026-01-30 07:41:12.929+00	t
1802	24.2	2026-01-30 07:41:15.905+00	t
1803	24.2	2026-01-30 07:41:18.953+00	t
1804	24.2	2026-01-30 07:41:21.928+00	t
1805	24.45	2026-01-30 07:41:24.976+00	t
1806	24.2	2026-01-30 07:41:27.952+00	t
1807	24.175	2026-01-30 07:41:31+00	t
1808	24.175	2026-01-30 07:41:33.976+00	t
1809	24.175	2026-01-30 07:41:37.024+00	t
1810	24.175	2026-01-30 07:41:39.999+00	t
1811	24.175	2026-01-30 07:41:43.047+00	t
1812	24.175	2026-01-30 07:41:46.023+00	t
1813	24.175	2026-01-30 07:41:49.071+00	t
1814	24.15	2026-01-30 07:41:52.046+00	t
1815	24.15	2026-01-30 07:41:55.094+00	t
1816	24.15	2026-01-30 07:41:58.07+00	t
1817	24.15	2026-01-30 07:42:01.117+00	t
1818	24.15	2026-01-30 07:42:04.093+00	t
1819	24.15	2026-01-30 07:42:07.141+00	t
1820	24.15	2026-01-30 07:42:10.117+00	t
1821	24.15	2026-01-30 07:42:13.165+00	t
1822	24.15	2026-01-30 07:42:16.141+00	t
1823	24.15	2026-01-30 07:42:19.189+00	t
1824	24.15	2026-01-30 07:42:22.164+00	t
1825	24.125	2026-01-30 07:42:25.212+00	t
1826	24.125	2026-01-30 07:42:28.187+00	t
1827	24.125	2026-01-30 07:42:31.234+00	t
1828	24.125	2026-01-30 07:42:34.281+00	t
1829	24.125	2026-01-30 07:42:37.328+00	t
1830	24.125	2026-01-30 07:42:40.375+00	t
1831	24.125	2026-01-30 07:42:43.387+00	t
1832	24.125	2026-01-30 07:42:46.435+00	t
1833	24.125	2026-01-30 07:42:49.482+00	t
1834	24.125	2026-01-30 07:42:52.458+00	t
1835	24.125	2026-01-30 07:42:55.507+00	t
1836	24.125	2026-01-30 07:42:58.555+00	t
1837	24.125	2026-01-30 07:43:01.53+00	t
1838	24.125	2026-01-30 07:43:04.577+00	t
1839	24.125	2026-01-30 07:43:07.625+00	t
1840	24.125	2026-01-30 07:43:10.601+00	t
1841	24.125	2026-01-30 07:43:13.647+00	t
1842	24.125	2026-01-30 07:43:16.694+00	t
1843	24.125	2026-01-30 07:43:19.741+00	t
1844	24.125	2026-01-30 07:43:22.788+00	t
1845	24.125	2026-01-30 07:43:25.8+00	t
1846	24.125	2026-01-30 07:43:28.847+00	t
1847	24.125	2026-01-30 07:43:31.824+00	t
1848	24.125	2026-01-30 07:43:34.872+00	t
1849	24.125	2026-01-30 07:43:37.847+00	t
1850	24.125	2026-01-30 07:43:40.894+00	t
1851	24.125	2026-01-30 07:43:43.941+00	t
1852	24.125	2026-01-30 07:43:46.988+00	t
1853	24.125	2026-01-30 07:43:50.036+00	t
1854	24.125	2026-01-30 07:43:53.011+00	t
1855	24.125	2026-01-30 07:43:56.058+00	t
1856	24.125	2026-01-30 07:43:59.105+00	t
1857	24.125	2026-01-30 07:44:02.152+00	t
1858	24.125	2026-01-30 07:44:05.2+00	t
1859	24.125	2026-01-30 07:44:08.175+00	t
1860	24.125	2026-01-30 07:44:11.222+00	t
1861	24.125	2026-01-30 07:44:14.269+00	t
1862	24.125	2026-01-30 07:44:17.315+00	t
1863	24.125	2026-01-30 07:44:20.363+00	t
1864	24.125	2026-01-30 07:44:23.339+00	t
1865	24.125	2026-01-30 07:44:26.386+00	t
1866	24.125	2026-01-30 07:44:29.432+00	t
1867	24.125	2026-01-30 07:44:32.48+00	t
1868	24.125	2026-01-30 07:44:35.527+00	t
1869	24.125	2026-01-30 07:44:38.503+00	t
1870	24.125	2026-01-30 07:44:41.55+00	t
1871	24.125	2026-01-30 07:44:44.597+00	t
1872	24.375	2026-01-30 07:44:47.644+00	t
1873	24.125	2026-01-30 07:44:50.691+00	t
1874	24.125	2026-01-30 07:44:53.667+00	t
1875	24.125	2026-01-30 07:44:56.714+00	t
1876	24.125	2026-01-30 07:44:59.76+00	t
1877	24.125	2026-01-30 07:45:02.807+00	t
1878	24.125	2026-01-30 07:45:05.855+00	t
1879	24.125	2026-01-30 07:45:08.83+00	t
1880	24.125	2026-01-30 07:45:11.878+00	t
1881	24.125	2026-01-30 07:45:14.924+00	t
1882	24.125	2026-01-30 07:45:17.971+00	t
1883	24.125	2026-01-30 07:45:21.019+00	t
1884	24.125	2026-01-30 07:45:23.994+00	t
1885	24.125	2026-01-30 07:45:27.041+00	t
1886	24.125	2026-01-30 07:45:30.09+00	t
1887	24.125	2026-01-30 07:45:33.137+00	t
1888	24.15	2026-01-30 07:45:36.113+00	t
1889	24.425	2026-01-30 07:45:39.161+00	t
1890	24.2	2026-01-30 07:45:42.137+00	t
1891	24.5	2026-01-30 07:45:45.186+00	t
1892	24.275	2026-01-30 07:45:48.235+00	t
1893	24.325	2026-01-30 07:45:51.21+00	t
1894	24.625	2026-01-30 07:45:54.258+00	t
1895	24.4	2026-01-30 07:45:57.233+00	t
1896	24.45	2026-01-30 07:46:00.281+00	t
1897	24.5	2026-01-30 07:46:03.348+00	t
1898	24.525	2026-01-30 07:46:06.305+00	t
1899	24.575	2026-01-30 07:46:09.316+00	t
1900	24.6	2026-01-30 07:46:12.364+00	t
1901	24.625	2026-01-30 07:46:15.341+00	t
1902	24.9	2026-01-30 07:46:18.352+00	t
1903	24.65	2026-01-30 07:46:21.4+00	t
1904	24.65	2026-01-30 07:46:24.376+00	t
1905	24.9	2026-01-30 07:46:27.388+00	t
1906	25.15	2026-01-30 07:46:30.399+00	t
1907	24.9	2026-01-30 07:46:33.447+00	t
1908	25.15	2026-01-30 07:46:36.423+00	t
1909	25.15	2026-01-30 07:46:39.434+00	t
1912	25.375	2026-01-30 07:46:48.508+00	t
1915	25.35	2026-01-30 07:46:57.506+00	t
1918	25.35	2026-01-30 07:47:07.652+00	t
1921	25.075	2026-01-30 07:47:15.58+00	t
1924	25.3	2026-01-30 07:47:24.653+00	t
1927	24.775	2026-01-30 07:47:33.724+00	t
1930	25.025	2026-01-30 07:47:42.723+00	t
1933	24.75	2026-01-30 07:47:51.795+00	t
1936	24.975	2026-01-30 07:48:00.936+00	t
1939	24.975	2026-01-30 07:48:10.076+00	t
1942	24.95	2026-01-30 07:48:19.468+00	t
1945	24.95	2026-01-30 07:48:28.352+00	t
1948	24.7	2026-01-30 07:48:37.492+00	t
1951	24.675	2026-01-30 07:48:46.632+00	t
1954	24.675	2026-01-30 07:48:55.773+00	t
1957	24.675	2026-01-30 07:49:04.913+00	t
1960	24.925	2026-01-30 07:49:14.05+00	t
1963	24.65	2026-01-30 07:49:23.191+00	t
1966	24.65	2026-01-30 07:49:32.33+00	t
1969	24.9	2026-01-30 07:49:41.469+00	t
1972	24.875	2026-01-30 07:49:50.609+00	t
1975	24.875	2026-01-30 07:49:59.747+00	t
1978	24.375	2026-01-30 07:50:08.888+00	t
1981	24.625	2026-01-30 07:50:18.028+00	t
1984	24.625	2026-01-30 07:50:27.166+00	t
1987	24.6	2026-01-30 07:50:36.306+00	t
1990	24.6	2026-01-30 07:50:45.445+00	t
1993	24.6	2026-01-30 07:50:54.584+00	t
1996	24.35	2026-01-30 07:51:03.725+00	t
1999	24.35	2026-01-30 07:51:12.863+00	t
2002	24.575	2026-01-30 07:51:22.002+00	t
2005	24.575	2026-01-30 07:51:31.144+00	t
2008	24.575	2026-01-30 07:51:40.212+00	t
2011	24.575	2026-01-30 07:51:49.869+00	t
2014	24.575	2026-01-30 07:51:58.422+00	t
2017	24.575	2026-01-30 07:52:07.561+00	t
2020	24.575	2026-01-30 07:52:16.699+00	t
2023	24.325	2026-01-30 07:52:25.839+00	t
2026	24.575	2026-01-30 07:52:34.977+00	t
2029	24.575	2026-01-30 07:52:44.117+00	t
2032	24.575	2026-01-30 07:52:53.257+00	t
2035	24.325	2026-01-30 07:53:02.394+00	t
2038	24.575	2026-01-30 07:53:11.535+00	t
2041	24.575	2026-01-30 07:53:20.674+00	t
2044	24.575	2026-01-30 07:53:29.813+00	t
2047	24.575	2026-01-30 07:53:38.954+00	t
2050	24.575	2026-01-30 07:53:48.091+00	t
2053	24.575	2026-01-30 07:53:57.232+00	t
2056	24.575	2026-01-30 07:54:06.372+00	t
2059	24.825	2026-01-30 07:54:15.511+00	t
2062	24.55	2026-01-30 07:54:24.65+00	t
2065	24.55	2026-01-30 07:54:33.791+00	t
2068	24.55	2026-01-30 07:54:42.93+00	t
2071	24.55	2026-01-30 07:54:52.07+00	t
2074	24.55	2026-01-30 07:55:01.21+00	t
2077	24.55	2026-01-30 07:55:10.35+00	t
2080	24.55	2026-01-30 07:55:19.489+00	t
2083	24.3	2026-01-30 07:55:28.629+00	t
2086	24.55	2026-01-30 07:55:37.768+00	t
2089	24.55	2026-01-30 07:55:46.907+00	t
2092	24.55	2026-01-30 07:55:56.047+00	t
2095	24.3	2026-01-30 07:56:05.188+00	t
2098	24.3	2026-01-30 07:56:14.326+00	t
2101	24.55	2026-01-30 07:56:23.465+00	t
2104	24.55	2026-01-30 07:56:32.606+00	t
2107	24.55	2026-01-30 07:56:41.744+00	t
2110	24.55	2026-01-30 07:56:50.882+00	t
2113	24.55	2026-01-30 07:57:00.022+00	t
2116	24.525	2026-01-30 07:57:09.161+00	t
2119	24.3	2026-01-30 07:57:18.299+00	t
2122	24.55	2026-01-30 07:57:27.439+00	t
2125	24.55	2026-01-30 07:57:36.582+00	t
2128	24.55	2026-01-30 07:57:45.721+00	t
2777	24.125	2026-01-30 08:40:52.181+00	t
2782	24.125	2026-01-30 08:41:07.314+00	t
2784	24.125	2026-01-30 08:41:13.338+00	t
2786	24.15	2026-01-30 08:41:19.434+00	t
2789	23.875	2026-01-30 08:41:28.434+00	t
2791	24.125	2026-01-30 08:41:34.494+00	t
2793	24.125	2026-01-30 08:41:40.554+00	t
2795	24.125	2026-01-30 08:41:46.651+00	t
2797	24.125	2026-01-30 08:41:52.675+00	t
2799	23.875	2026-01-30 08:41:58.699+00	t
2801	23.875	2026-01-30 08:42:04.759+00	t
2803	23.875	2026-01-30 08:42:10.855+00	t
2808	24.125	2026-01-30 08:42:26.059+00	t
2810	23.875	2026-01-30 08:42:32.084+00	t
2812	24.125	2026-01-30 08:42:38.108+00	t
2815	24.125	2026-01-30 08:42:47.218+00	t
2817	24.125	2026-01-30 08:42:53.243+00	t
2819	24.125	2026-01-30 08:42:59.303+00	t
2824	23.875	2026-01-30 08:43:14.508+00	t
2826	24.125	2026-01-30 08:43:20.603+00	t
2831	23.875	2026-01-30 08:43:35.702+00	t
2833	23.875	2026-01-30 08:43:41.727+00	t
2838	24.125	2026-01-30 08:43:56.896+00	t
2840	24.125	2026-01-30 08:44:02.956+00	t
2845	24.125	2026-01-30 08:44:18.089+00	t
2847	23.875	2026-01-30 08:44:24.149+00	t
2849	23.875	2026-01-30 08:44:30.246+00	t
2852	23.875	2026-01-30 08:44:39.318+00	t
2855	24.125	2026-01-30 08:44:48.392+00	t
2858	24.125	2026-01-30 08:44:57.428+00	t
2861	24.125	2026-01-30 08:45:06.578+00	t
2864	24.125	2026-01-30 08:45:15.539+00	t
2884	23.775	2026-02-02 05:54:47.373+00	f
2889	23.75	2026-02-02 05:55:02.55+00	f
2898	23.9	2026-02-02 06:00:02.27+00	f
2900	23.925	2026-02-02 06:00:08.317+00	f
2907	23.4	2026-02-02 06:00:32.278+00	f
2909	23.675	2026-02-02 06:00:38.307+00	f
2914	23.4	2026-02-02 06:00:53.431+00	f
2918	23.4	2026-02-02 06:01:12.205+00	f
2926	23.4	2026-02-02 06:01:36.482+00	f
2928	23.375	2026-02-02 06:01:42.561+00	f
2933	23.625	2026-02-02 06:01:57.676+00	f
2942	23.375	2026-02-02 06:02:24.981+00	f
2947	23.9	2026-02-02 06:02:40.153+00	f
2952	23.625	2026-02-02 06:02:55.331+00	f
2957	23.625	2026-02-02 06:03:10.505+00	f
2961	23.625	2026-02-02 06:03:22.646+00	f
2966	23.9	2026-02-02 06:03:37.78+00	f
2974	23.625	2026-02-02 06:04:06.088+00	f
2980	23.375	2026-02-02 06:04:38.505+00	f
2982	23.375	2026-02-02 06:04:44.534+00	f
2987	23.625	2026-02-02 06:04:59.653+00	f
2991	23.375	2026-02-02 06:05:11.789+00	f
2996	23.375	2026-02-02 06:05:26.958+00	f
3001	23.875	2026-02-02 06:05:42.128+00	f
3006	23.375	2026-02-02 06:05:57.297+00	f
3015	23.9	2026-02-02 06:06:24.567+00	f
3020	23.9	2026-02-02 06:06:39.743+00	f
3293	24.4	2026-02-02 06:37:55.834+00	f
3294	24.4	2026-02-02 06:37:58.87+00	f
3295	24.15	2026-02-02 06:38:01.904+00	f
1910	25.125	2026-01-30 07:46:42.482+00	t
1913	25.375	2026-01-30 07:46:51.483+00	t
1916	25.35	2026-01-30 07:47:00.555+00	t
1919	25.35	2026-01-30 07:47:09.557+00	t
1922	25.325	2026-01-30 07:47:18.627+00	t
1925	25.05	2026-01-30 07:47:27.629+00	t
1928	24.775	2026-01-30 07:47:36.7+00	t
1931	25.0	2026-01-30 07:47:45.772+00	t
1934	25.0	2026-01-30 07:47:54.842+00	t
1937	24.975	2026-01-30 07:48:03.983+00	t
1940	24.975	2026-01-30 07:48:13.122+00	t
1943	24.95	2026-01-30 07:48:22.259+00	t
1946	24.95	2026-01-30 07:48:31.399+00	t
1949	24.95	2026-01-30 07:48:40.538+00	t
1952	25.175	2026-01-30 07:48:49.679+00	t
1955	24.675	2026-01-30 07:48:58.82+00	t
1958	24.925	2026-01-30 07:49:07.958+00	t
1961	24.9	2026-01-30 07:49:17.097+00	t
1964	24.9	2026-01-30 07:49:26.238+00	t
1967	24.9	2026-01-30 07:49:35.376+00	t
1970	24.9	2026-01-30 07:49:44.516+00	t
1973	24.625	2026-01-30 07:49:53.655+00	t
1976	24.875	2026-01-30 07:50:02.807+00	t
1979	24.625	2026-01-30 07:50:11.935+00	t
1982	24.875	2026-01-30 07:50:21.074+00	t
1985	24.375	2026-01-30 07:50:31.895+00	t
1988	24.35	2026-01-30 07:50:39.353+00	t
1991	24.6	2026-01-30 07:50:48.491+00	t
1994	24.6	2026-01-30 07:50:57.631+00	t
1997	24.6	2026-01-30 07:51:06.771+00	t
2000	24.6	2026-01-30 07:51:15.91+00	t
2003	24.575	2026-01-30 07:51:25.049+00	t
2006	24.325	2026-01-30 07:51:34.119+00	t
2009	24.575	2026-01-30 07:51:43.259+00	t
2012	24.575	2026-01-30 07:51:52.328+00	t
2015	24.575	2026-01-30 07:52:01.469+00	t
2018	24.575	2026-01-30 07:52:10.607+00	t
2021	24.575	2026-01-30 07:52:19.746+00	t
2024	24.575	2026-01-30 07:52:28.885+00	t
2027	24.575	2026-01-30 07:52:38.023+00	t
2030	24.575	2026-01-30 07:52:47.164+00	t
2033	24.575	2026-01-30 07:52:56.303+00	t
2036	24.575	2026-01-30 07:53:05.441+00	t
2039	24.325	2026-01-30 07:53:14.582+00	t
2042	24.575	2026-01-30 07:53:23.72+00	t
2045	24.575	2026-01-30 07:53:32.86+00	t
2048	24.575	2026-01-30 07:53:42+00	t
2051	24.325	2026-01-30 07:53:51.138+00	t
2054	24.575	2026-01-30 07:54:00.279+00	t
2057	24.575	2026-01-30 07:54:09.418+00	t
2060	24.55	2026-01-30 07:54:18.557+00	t
2063	24.3	2026-01-30 07:54:27.697+00	t
2066	24.55	2026-01-30 07:54:36.837+00	t
2069	24.3	2026-01-30 07:54:45.977+00	t
2072	24.575	2026-01-30 07:54:55.117+00	t
2075	24.55	2026-01-30 07:55:04.257+00	t
2078	24.55	2026-01-30 07:55:13.396+00	t
2081	24.55	2026-01-30 07:55:22.535+00	t
2084	24.3	2026-01-30 07:55:31.676+00	t
2087	24.3	2026-01-30 07:55:40.815+00	t
2090	24.3	2026-01-30 07:55:49.954+00	t
2093	24.55	2026-01-30 07:55:59.095+00	t
2096	24.55	2026-01-30 07:56:08.234+00	t
2099	24.55	2026-01-30 07:56:17.372+00	t
2102	24.55	2026-01-30 07:56:26.511+00	t
2105	24.55	2026-01-30 07:56:35.652+00	t
2108	24.55	2026-01-30 07:56:44.79+00	t
2111	24.3	2026-01-30 07:56:53.928+00	t
2114	24.3	2026-01-30 07:57:03.069+00	t
2117	24.55	2026-01-30 07:57:12.207+00	t
2120	24.55	2026-01-30 07:57:21.345+00	t
2123	24.3	2026-01-30 07:57:30.487+00	t
2126	24.55	2026-01-30 07:57:39.628+00	t
2778	24.125	2026-01-30 08:40:55.228+00	t
2780	24.125	2026-01-30 08:41:01.254+00	t
2785	24.125	2026-01-30 08:41:16.386+00	t
2787	23.9	2026-01-30 08:41:22.41+00	t
2792	24.125	2026-01-30 08:41:37.543+00	t
2794	24.125	2026-01-30 08:41:43.603+00	t
2804	24.125	2026-01-30 08:42:13.903+00	t
2806	23.875	2026-01-30 08:42:19.963+00	t
2811	24.125	2026-01-30 08:42:35.132+00	t
2813	24.125	2026-01-30 08:42:41.157+00	t
2818	24.125	2026-01-30 08:42:56.291+00	t
2820	23.875	2026-01-30 08:43:02.35+00	t
2822	24.125	2026-01-30 08:43:08.446+00	t
2825	23.875	2026-01-30 08:43:17.555+00	t
2827	24.125	2026-01-30 08:43:23.579+00	t
2829	24.125	2026-01-30 08:43:29.676+00	t
2832	24.125	2026-01-30 08:43:38.752+00	t
2834	24.125	2026-01-30 08:43:44.775+00	t
2836	23.875	2026-01-30 08:43:50.836+00	t
2841	24.125	2026-01-30 08:44:05.967+00	t
2843	23.875	2026-01-30 08:44:12.063+00	t
2848	23.875	2026-01-30 08:44:27.197+00	t
2850	23.625	2026-01-30 08:44:33.222+00	t
2853	24.125	2026-01-30 08:44:42.295+00	t
2856	23.875	2026-01-30 08:44:51.368+00	t
2859	23.625	2026-01-30 08:45:00.476+00	t
2862	24.125	2026-01-30 08:45:09.552+00	t
2865	23.875	2026-01-30 08:45:18.588+00	t
2885	23.775	2026-02-02 05:54:50.411+00	f
2890	23.75	2026-02-02 05:55:05.584+00	f
2902	23.675	2026-02-02 06:00:14.388+00	f
2904	23.675	2026-02-02 06:00:23.201+00	f
2911	23.675	2026-02-02 06:00:44.324+00	f
2916	23.4	2026-02-02 06:01:06.138+00	f
2920	23.4	2026-02-02 06:01:18.273+00	f
2922	23.4	2026-02-02 06:01:24.4+00	f
2927	23.375	2026-02-02 06:01:39.517+00	f
2929	23.625	2026-02-02 06:01:45.572+00	f
2934	23.4	2026-02-02 06:02:00.709+00	f
2938	23.4	2026-02-02 06:02:12.846+00	f
2943	23.375	2026-02-02 06:02:28.016+00	f
2948	23.4	2026-02-02 06:02:43.186+00	f
2953	23.625	2026-02-02 06:02:58.366+00	f
2962	23.875	2026-02-02 06:03:25.681+00	f
2967	23.9	2026-02-02 06:03:40.816+00	f
2973	23.625	2026-02-02 06:04:03.05+00	f
2975	23.625	2026-02-02 06:04:09.129+00	f
2979	23.375	2026-02-02 06:04:35.473+00	f
2986	23.375	2026-02-02 06:04:56.619+00	f
2995	23.625	2026-02-02 06:05:23.925+00	f
3000	23.375	2026-02-02 06:05:39.093+00	f
3005	23.375	2026-02-02 06:05:54.264+00	f
3010	23.625	2026-02-02 06:06:09.439+00	f
3014	23.625	2026-02-02 06:06:21.58+00	f
3019	23.65	2026-02-02 06:06:36.709+00	f
3024	23.9	2026-02-02 06:06:51.792+00	f
3296	24.15	2026-02-02 06:38:04.94+00	f
3298	24.15	2026-02-02 06:38:11.01+00	f
3301	24.15	2026-02-02 06:38:20.123+00	f
3306	24.15	2026-02-02 06:38:35.246+00	f
3308	24.15	2026-02-02 06:38:41.317+00	f
3312	24.4	2026-02-02 06:38:53.458+00	f
3315	24.4	2026-02-02 06:39:02.564+00	f
1911	25.375	2026-01-30 07:46:45.459+00	t
1914	25.125	2026-01-30 07:46:54.495+00	t
1917	25.35	2026-01-30 07:47:03.532+00	t
1920	25.325	2026-01-30 07:47:12.605+00	t
1923	25.3	2026-01-30 07:47:21.608+00	t
1926	24.8	2026-01-30 07:47:31.123+00	t
1929	25.025	2026-01-30 07:47:39.747+00	t
1932	25.0	2026-01-30 07:47:48.748+00	t
1935	25.0	2026-01-30 07:47:58.456+00	t
1938	24.725	2026-01-30 07:48:07.03+00	t
1941	24.975	2026-01-30 07:48:16.168+00	t
1944	24.95	2026-01-30 07:48:25.305+00	t
1947	24.95	2026-01-30 07:48:34.446+00	t
1950	24.95	2026-01-30 07:48:43.623+00	t
1953	24.675	2026-01-30 07:48:52.726+00	t
1956	24.925	2026-01-30 07:49:01.867+00	t
1959	24.925	2026-01-30 07:49:11.004+00	t
1962	24.65	2026-01-30 07:49:20.144+00	t
1965	24.9	2026-01-30 07:49:29.284+00	t
1968	24.65	2026-01-30 07:49:38.423+00	t
1971	24.875	2026-01-30 07:49:47.563+00	t
1974	25.125	2026-01-30 07:49:56.701+00	t
1977	24.625	2026-01-30 07:50:05.841+00	t
1980	24.625	2026-01-30 07:50:14.982+00	t
1983	24.625	2026-01-30 07:50:24.12+00	t
1986	24.625	2026-01-30 07:50:33.259+00	t
1989	24.6	2026-01-30 07:50:42.399+00	t
1992	24.6	2026-01-30 07:50:51.538+00	t
1995	24.6	2026-01-30 07:51:00.678+00	t
1998	24.6	2026-01-30 07:51:09.816+00	t
2001	24.325	2026-01-30 07:51:18.956+00	t
2004	24.575	2026-01-30 07:51:28.096+00	t
2007	24.575	2026-01-30 07:51:37.165+00	t
2010	24.325	2026-01-30 07:51:46.307+00	t
2013	24.325	2026-01-30 07:51:55.375+00	t
2016	24.325	2026-01-30 07:52:04.515+00	t
2019	24.575	2026-01-30 07:52:13.653+00	t
2022	24.575	2026-01-30 07:52:22.792+00	t
2025	24.575	2026-01-30 07:52:31.931+00	t
2028	24.575	2026-01-30 07:52:41.07+00	t
2031	24.575	2026-01-30 07:52:50.211+00	t
2034	24.325	2026-01-30 07:52:59.349+00	t
2037	24.575	2026-01-30 07:53:08.488+00	t
2040	24.325	2026-01-30 07:53:17.628+00	t
2043	24.575	2026-01-30 07:53:26.767+00	t
2046	24.575	2026-01-30 07:53:35.907+00	t
2049	24.575	2026-01-30 07:53:45.046+00	t
2052	24.575	2026-01-30 07:53:54.185+00	t
2055	24.575	2026-01-30 07:54:03.326+00	t
2058	24.55	2026-01-30 07:54:12.464+00	t
2061	24.55	2026-01-30 07:54:21.603+00	t
2064	24.55	2026-01-30 07:54:30.744+00	t
2067	24.55	2026-01-30 07:54:39.883+00	t
2070	24.55	2026-01-30 07:54:49.024+00	t
2073	24.575	2026-01-30 07:54:58.165+00	t
2076	24.55	2026-01-30 07:55:07.304+00	t
2079	24.55	2026-01-30 07:55:16.442+00	t
2082	24.3	2026-01-30 07:55:25.582+00	t
2085	24.3	2026-01-30 07:55:34.722+00	t
2088	24.55	2026-01-30 07:55:43.862+00	t
2091	24.55	2026-01-30 07:55:53+00	t
2094	24.3	2026-01-30 07:56:02.142+00	t
2097	24.55	2026-01-30 07:56:11.28+00	t
2100	24.55	2026-01-30 07:56:20.418+00	t
2103	24.55	2026-01-30 07:56:29.559+00	t
2106	24.55	2026-01-30 07:56:38.698+00	t
2109	24.3	2026-01-30 07:56:47.836+00	t
2112	24.55	2026-01-30 07:56:56.975+00	t
2115	24.55	2026-01-30 07:57:06.92+00	t
2118	24.55	2026-01-30 07:57:15.253+00	t
2121	24.3	2026-01-30 07:57:24.392+00	t
2124	24.55	2026-01-30 07:57:33.534+00	t
2127	24.55	2026-01-30 07:57:42.674+00	t
2129	24.55	2026-01-30 07:57:48.767+00	t
2130	24.55	2026-01-30 07:57:51.815+00	t
2131	24.3	2026-01-30 07:57:54.863+00	t
2132	24.55	2026-01-30 07:57:58.337+00	t
2133	24.55	2026-01-30 07:58:00.889+00	t
2134	24.55	2026-01-30 07:58:03.937+00	t
2135	24.3	2026-01-30 07:58:06.985+00	t
2136	24.55	2026-01-30 07:58:10.032+00	t
2137	24.3	2026-01-30 07:58:13.081+00	t
2138	24.55	2026-01-30 07:58:16.128+00	t
2139	24.55	2026-01-30 07:58:19.106+00	t
2140	24.55	2026-01-30 07:58:22.154+00	t
2141	24.8	2026-01-30 07:58:25.202+00	t
2142	24.775	2026-01-30 07:58:28.25+00	t
2143	24.775	2026-01-30 07:58:31.297+00	t
2144	24.8	2026-01-30 07:58:34.345+00	t
2145	24.8	2026-01-30 07:58:37.392+00	t
2146	25.025	2026-01-30 07:58:40.44+00	t
2147	24.775	2026-01-30 07:58:43.487+00	t
2148	25.025	2026-01-30 07:58:47.002+00	t
2149	25.025	2026-01-30 07:58:49.581+00	t
2150	24.775	2026-01-30 07:58:52.629+00	t
2151	25.025	2026-01-30 07:58:55.677+00	t
2152	24.775	2026-01-30 07:58:58.725+00	t
2153	24.775	2026-01-30 07:59:01.772+00	t
2154	25.025	2026-01-30 07:59:04.819+00	t
2155	25.025	2026-01-30 07:59:07.866+00	t
2156	25.275	2026-01-30 07:59:10.913+00	t
2157	25.275	2026-01-30 07:59:13.963+00	t
2158	25.275	2026-01-30 07:59:17.009+00	t
2159	25.275	2026-01-30 07:59:20.056+00	t
2160	25.275	2026-01-30 07:59:23.104+00	t
2161	25.275	2026-01-30 07:59:26.152+00	t
2162	25.275	2026-01-30 07:59:29.199+00	t
2163	25.275	2026-01-30 07:59:32.247+00	t
2164	25.275	2026-01-30 07:59:35.295+00	t
2165	25.275	2026-01-30 07:59:38.342+00	t
2166	25.275	2026-01-30 07:59:41.39+00	t
2167	25.25	2026-01-30 07:59:44.437+00	t
2168	25.25	2026-01-30 07:59:47.484+00	t
2169	25.25	2026-01-30 07:59:50.531+00	t
2170	25.25	2026-01-30 07:59:53.577+00	t
2171	25.25	2026-01-30 07:59:56.623+00	t
2172	25.275	2026-01-30 07:59:59.67+00	t
2173	25.275	2026-01-30 08:00:02.717+00	t
2174	25.275	2026-01-30 08:00:05.764+00	t
2175	25.275	2026-01-30 08:00:08.811+00	t
2176	25.275	2026-01-30 08:00:11.859+00	t
2177	25.025	2026-01-30 08:00:14.906+00	t
2178	24.75	2026-01-30 08:00:17.954+00	t
2179	25.0	2026-01-30 08:00:21.001+00	t
2180	25.0	2026-01-30 08:00:24.048+00	t
2181	24.75	2026-01-30 08:00:27.094+00	t
2182	25.0	2026-01-30 08:00:30.14+00	t
2183	25.0	2026-01-30 08:00:33.187+00	t
2184	25.0	2026-01-30 08:00:36.233+00	t
2185	25.0	2026-01-30 08:00:39.279+00	t
2186	24.75	2026-01-30 08:00:42.326+00	t
2187	25.0	2026-01-30 08:00:45.374+00	t
2188	25.0	2026-01-30 08:00:48.421+00	t
2189	24.75	2026-01-30 08:00:51.469+00	t
2190	24.75	2026-01-30 08:00:54.514+00	t
2191	24.75	2026-01-30 08:00:57.56+00	t
2192	24.725	2026-01-30 08:01:00.606+00	t
2195	24.75	2026-01-30 08:01:09.679+00	t
2198	24.975	2026-01-30 08:01:18.819+00	t
2201	24.725	2026-01-30 08:01:27.961+00	t
2204	24.975	2026-01-30 08:01:37.031+00	t
2207	24.975	2026-01-30 08:01:46.101+00	t
2210	24.725	2026-01-30 08:01:55.242+00	t
2213	24.725	2026-01-30 08:02:04.313+00	t
2216	24.975	2026-01-30 08:02:13.453+00	t
2219	24.975	2026-01-30 08:02:22.597+00	t
2222	24.95	2026-01-30 08:02:31.738+00	t
2225	24.95	2026-01-30 08:02:40.881+00	t
2228	24.95	2026-01-30 08:02:49.951+00	t
2231	24.95	2026-01-30 08:02:59.022+00	t
2234	24.95	2026-01-30 08:03:08.164+00	t
2237	24.95	2026-01-30 08:03:17.235+00	t
2240	24.95	2026-01-30 08:03:26.377+00	t
2243	24.95	2026-01-30 08:03:35.447+00	t
2246	25.2	2026-01-30 08:03:44.591+00	t
2249	25.2	2026-01-30 08:03:53.732+00	t
2252	25.2	2026-01-30 08:04:02.874+00	t
2255	25.45	2026-01-30 08:04:12.018+00	t
2258	25.95	2026-01-30 08:04:21.159+00	t
2261	25.95	2026-01-30 08:04:30.299+00	t
2264	25.925	2026-01-30 08:04:39.406+00	t
2267	25.675	2026-01-30 08:04:48.548+00	t
2270	25.675	2026-01-30 08:04:57.618+00	t
2273	25.675	2026-01-30 08:05:06.76+00	t
2276	25.5	2026-01-30 08:05:15.76+00	t
2279	25.65	2026-01-30 08:05:24.868+00	t
2282	25.85	2026-01-30 08:05:33.903+00	t
2285	26.05	2026-01-30 08:05:42.975+00	t
2288	26.15	2026-01-30 08:05:52.012+00	t
2291	26.2	2026-01-30 08:06:01.048+00	t
2294	26.3	2026-01-30 08:06:10.083+00	t
2297	26.15	2026-01-30 08:06:19.119+00	t
2300	26.2	2026-01-30 08:06:28.154+00	t
2303	26.175	2026-01-30 08:06:37.189+00	t
2306	26.125	2026-01-30 08:06:46.224+00	t
2309	26.075	2026-01-30 08:06:55.296+00	t
2312	25.775	2026-01-30 08:07:04.331+00	t
2315	25.7	2026-01-30 08:07:13.403+00	t
2318	25.425	2026-01-30 08:07:22.991+00	t
2321	25.375	2026-01-30 08:07:31.477+00	t
2324	25.35	2026-01-30 08:07:40.549+00	t
2327	25.35	2026-01-30 08:07:49.623+00	t
2330	25.6	2026-01-30 08:07:58.66+00	t
2333	25.35	2026-01-30 08:08:19.84+00	t
2336	25.425	2026-01-30 08:08:28.876+00	t
2339	25.725	2026-01-30 08:08:37.911+00	t
2342	25.725	2026-01-30 08:08:46.946+00	t
2345	25.7	2026-01-30 08:08:56.019+00	t
2350	25.025	2026-01-30 08:19:28.052+00	t
2353	25.0	2026-01-30 08:19:32.105+00	t
2356	24.95	2026-01-30 08:19:41.702+00	t
2359	24.925	2026-01-30 08:19:50.214+00	t
2362	24.875	2026-01-30 08:19:59.286+00	t
2365	24.85	2026-01-30 08:20:08.321+00	t
2368	24.825	2026-01-30 08:20:17.358+00	t
2371	24.8	2026-01-30 08:20:26.393+00	t
2374	24.775	2026-01-30 08:20:35.468+00	t
2377	24.75	2026-01-30 08:20:44.471+00	t
2380	24.7	2026-01-30 08:20:53.543+00	t
2383	24.675	2026-01-30 08:21:02.58+00	t
2386	24.65	2026-01-30 08:21:11.615+00	t
2389	24.625	2026-01-30 08:21:20.65+00	t
2392	24.6	2026-01-30 08:21:29.687+00	t
2395	24.575	2026-01-30 08:21:38.796+00	t
2866	20.075	2026-02-02 01:52:21.746+00	t
2886	23.775	2026-02-02 05:54:53.445+00	f
2891	23.75	2026-02-02 05:55:08.621+00	f
2906	23.675	2026-02-02 06:00:29.243+00	f
2912	23.65	2026-02-02 06:00:47.36+00	f
2917	23.4	2026-02-02 06:01:09.172+00	f
2921	23.65	2026-02-02 06:01:21.308+00	f
2923	23.4	2026-02-02 06:01:27.412+00	f
2930	23.375	2026-02-02 06:01:48.574+00	f
2935	23.65	2026-02-02 06:02:03.744+00	f
2939	23.4	2026-02-02 06:02:15.88+00	f
2944	23.375	2026-02-02 06:02:31.05+00	f
2949	23.625	2026-02-02 06:02:46.225+00	f
2954	23.625	2026-02-02 06:03:01.4+00	f
2958	23.375	2026-02-02 06:03:13.54+00	f
2963	23.625	2026-02-02 06:03:28.719+00	f
2968	23.9	2026-02-02 06:03:43.803+00	f
2970	23.65	2026-02-02 06:03:49.832+00	f
2976	23.375	2026-02-02 06:04:12.141+00	f
2981	23.375	2026-02-02 06:04:41.491+00	f
2983	23.375	2026-02-02 06:04:47.545+00	f
2988	23.625	2026-02-02 06:05:02.686+00	f
2992	23.625	2026-02-02 06:05:14.824+00	f
2997	23.625	2026-02-02 06:05:29.992+00	f
3002	23.375	2026-02-02 06:05:45.162+00	f
3007	23.4	2026-02-02 06:06:00.331+00	f
3011	23.875	2026-02-02 06:06:12.474+00	f
3016	23.4	2026-02-02 06:06:27.604+00	f
3021	23.9	2026-02-02 06:06:42.781+00	f
3297	24.15	2026-02-02 06:38:07.975+00	f
3300	24.15	2026-02-02 06:38:17.081+00	f
3302	24.15	2026-02-02 06:38:23.136+00	f
3304	24.4	2026-02-02 06:38:29.176+00	f
3310	24.4	2026-02-02 06:38:47.388+00	f
3313	24.15	2026-02-02 06:38:56.494+00	f
3316	24.4	2026-02-02 06:39:05.598+00	f
3318	24.4	2026-02-02 06:39:11.669+00	f
3320	24.15	2026-02-02 06:39:17.739+00	f
3323	24.4	2026-02-02 06:39:26.845+00	f
3325	24.4	2026-02-02 06:39:32.915+00	f
3327	24.4	2026-02-02 06:39:38.985+00	f
3330	24.4	2026-02-02 06:39:48.091+00	f
3332	24.425	2026-02-02 06:39:54.17+00	f
3336	24.4	2026-02-02 06:40:06.301+00	f
3338	24.4	2026-02-02 06:40:12.371+00	f
3343	24.175	2026-02-02 06:40:27.547+00	f
3345	24.425	2026-02-02 06:40:33.619+00	f
3349	24.4	2026-02-02 06:40:45.761+00	f
3351	24.4	2026-02-02 06:40:51.832+00	f
3354	24.15	2026-02-02 06:41:00.938+00	f
3357	24.15	2026-02-02 06:41:14.553+00	f
3361	24.15	2026-02-02 06:41:25.09+00	f
3365	24.15	2026-02-02 06:41:37.186+00	f
3369	24.15	2026-02-02 06:41:50.912+00	f
3375	24.15	2026-02-02 06:42:13.89+00	f
3377	24.15	2026-02-02 06:42:16.655+00	f
3388	23.875	2026-02-02 06:42:58.844+00	f
3392	24.125	2026-02-02 06:43:03.489+00	f
3396	24.125	2026-02-02 06:43:14.34+00	f
3400	24.1	2026-02-02 06:43:26.951+00	f
3404	23.85	2026-02-02 06:43:39.269+00	f
3408	23.85	2026-02-02 06:43:50.723+00	f
3412	24.1	2026-02-02 06:44:02.866+00	f
3416	24.075	2026-02-02 06:44:15.011+00	f
3420	24.075	2026-02-02 06:44:27.156+00	f
3424	24.075	2026-02-02 06:44:39.3+00	f
3428	23.825	2026-02-02 06:44:51.444+00	f
3432	24.075	2026-02-02 06:45:03.59+00	f
2193	24.725	2026-01-30 08:01:03.654+00	t
2196	24.725	2026-01-30 08:01:12.725+00	t
2199	24.725	2026-01-30 08:01:21.866+00	t
2202	24.975	2026-01-30 08:01:30.937+00	t
2205	24.725	2026-01-30 08:01:40.078+00	t
2208	24.975	2026-01-30 08:01:49.148+00	t
2211	24.725	2026-01-30 08:01:58.289+00	t
2214	24.975	2026-01-30 08:02:07.359+00	t
2217	24.975	2026-01-30 08:02:16.501+00	t
2220	24.975	2026-01-30 08:02:25.644+00	t
2223	24.95	2026-01-30 08:02:34.785+00	t
2226	24.95	2026-01-30 08:02:43.929+00	t
2229	25.2	2026-01-30 08:02:52.998+00	t
2232	24.95	2026-01-30 08:03:02.07+00	t
2235	24.95	2026-01-30 08:03:11.212+00	t
2238	24.95	2026-01-30 08:03:20.282+00	t
2241	24.95	2026-01-30 08:03:29.353+00	t
2244	25.2	2026-01-30 08:03:38.495+00	t
2247	25.2	2026-01-30 08:03:47.639+00	t
2250	25.2	2026-01-30 08:03:56.779+00	t
2253	25.2	2026-01-30 08:04:05.922+00	t
2256	25.45	2026-01-30 08:04:15.065+00	t
2259	25.7	2026-01-30 08:04:24.205+00	t
2262	25.95	2026-01-30 08:04:33.347+00	t
2265	25.675	2026-01-30 08:04:42.454+00	t
2268	25.675	2026-01-30 08:04:51.596+00	t
2271	25.675	2026-01-30 08:05:00.665+00	t
2274	25.675	2026-01-30 08:05:09.736+00	t
2277	25.55	2026-01-30 08:05:18.809+00	t
2280	25.725	2026-01-30 08:05:27.844+00	t
2283	25.925	2026-01-30 08:05:36.915+00	t
2286	26.1	2026-01-30 08:05:45.987+00	t
2289	26.175	2026-01-30 08:05:55.06+00	t
2292	26.225	2026-01-30 08:06:04.059+00	t
2295	26.325	2026-01-30 08:06:13.094+00	t
2298	26.175	2026-01-30 08:06:22.13+00	t
2301	26.2	2026-01-30 08:06:31.165+00	t
2304	26.175	2026-01-30 08:06:40.2+00	t
2307	26.1	2026-01-30 08:06:49.236+00	t
2310	26.05	2026-01-30 08:06:58.272+00	t
2313	25.5	2026-01-30 08:07:07.343+00	t
2316	25.7	2026-01-30 08:07:16.452+00	t
2319	25.4	2026-01-30 08:07:25.452+00	t
2322	25.6	2026-01-30 08:07:34.488+00	t
2325	25.35	2026-01-30 08:07:43.599+00	t
2328	25.35	2026-01-30 08:07:52.599+00	t
2331	25.35	2026-01-30 08:08:13.815+00	t
2334	25.35	2026-01-30 08:08:22.851+00	t
2337	25.45	2026-01-30 08:08:31.886+00	t
2340	25.475	2026-01-30 08:08:40.923+00	t
2343	25.475	2026-01-30 08:08:50.825+00	t
2346	25.45	2026-01-30 08:08:58.995+00	t
2348	25.05	2026-01-30 08:19:21.961+00	t
2351	25.025	2026-01-30 08:19:29.152+00	t
2354	24.975	2026-01-30 08:19:36.776+00	t
2357	24.95	2026-01-30 08:19:44.983+00	t
2360	24.9	2026-01-30 08:19:53.225+00	t
2363	24.875	2026-01-30 08:20:02.298+00	t
2366	24.85	2026-01-30 08:20:11.333+00	t
2369	24.825	2026-01-30 08:20:20.37+00	t
2372	24.775	2026-01-30 08:20:29.406+00	t
2375	24.75	2026-01-30 08:20:38.444+00	t
2378	24.725	2026-01-30 08:20:47.519+00	t
2381	24.7	2026-01-30 08:20:56.591+00	t
2384	24.65	2026-01-30 08:21:05.591+00	t
2387	24.65	2026-01-30 08:21:14.626+00	t
2390	24.625	2026-01-30 08:21:23.7+00	t
2393	24.6	2026-01-30 08:21:32.736+00	t
2396	24.575	2026-01-30 08:21:41.808+00	t
2867	20.075	2026-02-02 01:52:51.867+00	f
2887	23.775	2026-02-02 05:54:56.479+00	f
2893	23.75	2026-02-02 05:55:14.697+00	f
2895	23.75	2026-02-02 05:55:20.743+00	f
2901	23.675	2026-02-02 06:00:11.352+00	f
2903	23.675	2026-02-02 06:00:20.189+00	f
2908	23.925	2026-02-02 06:00:35.265+00	f
2910	23.925	2026-02-02 06:00:41.319+00	f
2915	23.65	2026-02-02 06:00:59.327+00	f
2919	23.65	2026-02-02 06:01:15.239+00	f
2925	23.4	2026-02-02 06:01:33.448+00	f
2931	23.375	2026-02-02 06:01:51.608+00	f
2936	23.4	2026-02-02 06:02:06.778+00	f
2940	23.375	2026-02-02 06:02:18.914+00	f
2945	23.65	2026-02-02 06:02:34.085+00	f
2950	23.375	2026-02-02 06:02:49.261+00	f
2955	23.375	2026-02-02 06:03:04.435+00	f
2959	23.4	2026-02-02 06:03:16.575+00	f
2964	23.9	2026-02-02 06:03:31.756+00	f
2969	23.4	2026-02-02 06:03:46.84+00	f
2971	23.625	2026-02-02 06:03:56.982+00	f
2978	23.625	2026-02-02 06:04:32.436+00	f
2985	23.625	2026-02-02 06:04:53.583+00	f
2990	23.375	2026-02-02 06:05:08.754+00	f
2994	23.375	2026-02-02 06:05:20.891+00	f
2999	23.375	2026-02-02 06:05:36.059+00	f
3004	23.875	2026-02-02 06:05:51.231+00	f
3009	23.65	2026-02-02 06:06:06.405+00	f
3013	23.875	2026-02-02 06:06:18.544+00	f
3018	23.65	2026-02-02 06:06:33.674+00	f
3023	23.65	2026-02-02 06:06:48.804+00	f
3299	24.4	2026-02-02 06:38:14.045+00	f
3303	24.15	2026-02-02 06:38:26.14+00	f
3305	24.15	2026-02-02 06:38:32.212+00	f
3307	24.15	2026-02-02 06:38:38.283+00	f
3309	24.4	2026-02-02 06:38:44.353+00	f
3311	24.15	2026-02-02 06:38:50.422+00	f
3314	24.15	2026-02-02 06:38:59.528+00	f
3319	24.4	2026-02-02 06:39:14.704+00	f
3321	24.4	2026-02-02 06:39:20.775+00	f
3326	24.4	2026-02-02 06:39:35.949+00	f
3329	24.15	2026-02-02 06:39:45.056+00	f
3331	24.15	2026-02-02 06:39:51.126+00	f
3334	24.4	2026-02-02 06:40:00.231+00	f
3337	24.15	2026-02-02 06:40:09.336+00	f
3339	24.15	2026-02-02 06:40:15.408+00	f
3341	24.425	2026-02-02 06:40:21.477+00	f
3346	24.175	2026-02-02 06:40:36.654+00	f
3347	24.175	2026-02-02 06:40:39.69+00	f
3350	24.15	2026-02-02 06:40:48.797+00	f
3352	24.15	2026-02-02 06:40:54.867+00	f
3355	24.175	2026-02-02 06:41:13.985+00	f
3359	24.15	2026-02-02 06:41:19.064+00	f
3363	24.15	2026-02-02 06:41:31.625+00	f
3367	24.15	2026-02-02 06:41:43.258+00	f
3373	24.15	2026-02-02 06:42:10.714+00	f
3379	24.15	2026-02-02 06:42:22.727+00	f
3381	24.125	2026-02-02 06:42:28.798+00	f
3384	24.125	2026-02-02 06:42:37.907+00	f
3389	24.125	2026-02-02 06:42:59.059+00	f
3393	24.125	2026-02-02 06:43:05.231+00	f
3397	24.1	2026-02-02 06:43:17.376+00	f
3401	24.1	2026-02-02 06:43:29.52+00	f
3405	23.85	2026-02-02 06:43:41.664+00	f
3409	24.1	2026-02-02 06:43:53.759+00	f
3413	24.1	2026-02-02 06:44:05.904+00	f
3417	23.825	2026-02-02 06:44:18.047+00	f
2194	24.725	2026-01-30 08:01:06.632+00	t
2197	24.725	2026-01-30 08:01:15.773+00	t
2200	24.725	2026-01-30 08:01:24.913+00	t
2203	24.725	2026-01-30 08:01:33.984+00	t
2206	24.725	2026-01-30 08:01:43.126+00	t
2209	24.975	2026-01-30 08:01:52.195+00	t
2212	24.725	2026-01-30 08:02:01.337+00	t
2215	24.725	2026-01-30 08:02:10.406+00	t
2218	24.725	2026-01-30 08:02:19.549+00	t
2221	24.975	2026-01-30 08:02:28.691+00	t
2224	24.975	2026-01-30 08:02:37.833+00	t
2227	24.95	2026-01-30 08:02:46.904+00	t
2230	24.95	2026-01-30 08:02:56.046+00	t
2233	24.95	2026-01-30 08:03:05.117+00	t
2236	24.975	2026-01-30 08:03:14.187+00	t
2239	24.95	2026-01-30 08:03:23.329+00	t
2242	24.95	2026-01-30 08:03:32.4+00	t
2245	25.2	2026-01-30 08:03:41.543+00	t
2248	25.2	2026-01-30 08:03:50.685+00	t
2251	25.2	2026-01-30 08:03:59.827+00	t
2254	25.45	2026-01-30 08:04:08.97+00	t
2257	25.45	2026-01-30 08:04:18.112+00	t
2260	25.7	2026-01-30 08:04:27.252+00	t
2263	25.925	2026-01-30 08:04:36.395+00	t
2266	25.675	2026-01-30 08:04:45.501+00	t
2269	25.675	2026-01-30 08:04:54.571+00	t
2272	25.675	2026-01-30 08:05:03.712+00	t
2275	25.7	2026-01-30 08:05:12.784+00	t
2278	25.6	2026-01-30 08:05:21.82+00	t
2281	25.775	2026-01-30 08:05:30.855+00	t
2284	26.0	2026-01-30 08:05:39.927+00	t
2287	26.125	2026-01-30 08:05:49.036+00	t
2290	26.175	2026-01-30 08:05:58.036+00	t
2293	26.25	2026-01-30 08:06:07.107+00	t
2296	26.375	2026-01-30 08:06:16.142+00	t
2299	26.2	2026-01-30 08:06:25.178+00	t
2302	26.2	2026-01-30 08:06:34.213+00	t
2305	26.15	2026-01-30 08:06:43.248+00	t
2308	26.075	2026-01-30 08:06:52.248+00	t
2311	25.775	2026-01-30 08:07:01.283+00	t
2314	25.475	2026-01-30 08:07:10.392+00	t
2317	25.425	2026-01-30 08:07:21.107+00	t
2320	25.375	2026-01-30 08:07:28.464+00	t
2323	25.35	2026-01-30 08:07:37.537+00	t
2326	25.35	2026-01-30 08:07:46.574+00	t
2329	25.35	2026-01-30 08:07:55.611+00	t
2332	25.35	2026-01-30 08:08:16.864+00	t
2335	25.625	2026-01-30 08:08:25.863+00	t
2338	25.725	2026-01-30 08:08:34.899+00	t
2341	25.475	2026-01-30 08:08:43.934+00	t
2344	25.45	2026-01-30 08:08:52.969+00	t
2347	25.075	2026-01-30 08:19:14.035+00	t
2349	25.05	2026-01-30 08:19:23.284+00	t
2352	25.025	2026-01-30 08:19:29.43+00	t
2355	24.975	2026-01-30 08:19:39.637+00	t
2358	24.925	2026-01-30 08:19:47.201+00	t
2361	24.9	2026-01-30 08:19:56.274+00	t
2364	24.85	2026-01-30 08:20:05.309+00	t
2367	24.825	2026-01-30 08:20:14.383+00	t
2370	24.8	2026-01-30 08:20:23.381+00	t
2373	24.775	2026-01-30 08:20:32.419+00	t
2376	24.75	2026-01-30 08:20:41.494+00	t
2379	24.725	2026-01-30 08:20:50.567+00	t
2382	24.675	2026-01-30 08:20:59.568+00	t
2385	24.65	2026-01-30 08:21:08.689+00	t
2388	24.625	2026-01-30 08:21:17.674+00	t
2391	24.6	2026-01-30 08:21:26.675+00	t
2394	24.6	2026-01-30 08:21:35.747+00	t
2397	24.575	2026-01-30 08:21:44.82+00	t
2398	24.575	2026-01-30 08:21:47.83+00	t
2399	24.55	2026-01-30 08:21:50.878+00	t
2400	24.55	2026-01-30 08:21:53.855+00	t
2401	24.55	2026-01-30 08:21:56.903+00	t
2402	24.55	2026-01-30 08:21:59.951+00	t
2403	24.525	2026-01-30 08:22:02.927+00	t
2404	24.525	2026-01-30 08:22:05.976+00	t
2405	24.525	2026-01-30 08:22:08.987+00	t
2406	24.525	2026-01-30 08:22:12.035+00	t
2407	24.5	2026-01-30 08:22:15.048+00	t
2408	24.5	2026-01-30 08:22:18.096+00	t
2409	24.5	2026-01-30 08:22:21.145+00	t
2410	24.5	2026-01-30 08:22:24.122+00	t
2411	24.5	2026-01-30 08:22:27.17+00	t
2412	24.5	2026-01-30 08:22:30.218+00	t
2413	24.475	2026-01-30 08:22:33.267+00	t
2414	24.475	2026-01-30 08:22:36.279+00	t
2415	24.475	2026-01-30 08:22:39.29+00	t
2416	24.475	2026-01-30 08:22:42.338+00	t
2417	24.45	2026-01-30 08:22:45.314+00	t
2418	24.45	2026-01-30 08:22:48.363+00	t
2419	24.45	2026-01-30 08:22:51.411+00	t
2420	24.45	2026-01-30 08:22:54.459+00	t
2421	24.45	2026-01-30 08:22:57.436+00	t
2422	24.45	2026-01-30 08:23:00.485+00	t
2423	24.425	2026-01-30 08:23:03.534+00	t
2424	24.425	2026-01-30 08:23:06.582+00	t
2425	24.425	2026-01-30 08:23:09.558+00	t
2426	24.425	2026-01-30 08:23:12.57+00	t
2427	24.425	2026-01-30 08:23:15.581+00	t
2428	24.425	2026-01-30 08:23:18.629+00	t
2429	24.4	2026-01-30 08:23:21.605+00	t
2430	24.4	2026-01-30 08:23:24.653+00	t
2431	24.4	2026-01-30 08:23:27.701+00	t
2432	24.4	2026-01-30 08:23:30.679+00	t
2433	24.4	2026-01-30 08:23:33.728+00	t
2434	24.4	2026-01-30 08:23:36.739+00	t
2435	24.4	2026-01-30 08:23:39.788+00	t
2436	24.375	2026-01-30 08:23:42.836+00	t
2437	24.375	2026-01-30 08:23:45.812+00	t
2438	24.375	2026-01-30 08:23:48.823+00	t
2439	24.375	2026-01-30 08:23:51.872+00	t
2440	24.375	2026-01-30 08:23:55.15+00	t
2441	24.35	2026-01-30 08:23:58.263+00	t
2442	24.35	2026-01-30 08:24:00.908+00	t
2443	24.35	2026-01-30 08:24:03.956+00	t
2444	24.35	2026-01-30 08:24:06.934+00	t
2445	24.35	2026-01-30 08:24:09.945+00	t
2446	24.35	2026-01-30 08:24:12.957+00	t
2447	24.325	2026-01-30 08:24:15.969+00	t
2448	24.325	2026-01-30 08:24:18.98+00	t
2449	24.325	2026-01-30 08:24:22.028+00	t
2450	24.325	2026-01-30 08:24:25.004+00	t
2451	24.325	2026-01-30 08:24:28.015+00	t
2452	24.325	2026-01-30 08:24:31.028+00	t
2453	24.325	2026-01-30 08:24:34.076+00	t
2454	24.325	2026-01-30 08:24:37.052+00	t
2455	24.325	2026-01-30 08:24:40.1+00	t
2456	24.325	2026-01-30 08:24:43.076+00	t
2457	24.3	2026-01-30 08:24:46.088+00	t
2458	24.3	2026-01-30 08:24:49.137+00	t
2459	24.3	2026-01-30 08:24:52.113+00	t
2460	24.3	2026-01-30 08:24:55.162+00	t
2461	24.3	2026-01-30 08:24:58.137+00	t
2462	24.3	2026-01-30 08:25:01.185+00	t
2463	24.3	2026-01-30 08:25:04.197+00	t
2464	24.3	2026-01-30 08:25:07.246+00	t
2465	24.275	2026-01-30 08:25:10.257+00	t
2468	24.275	2026-01-30 08:25:19.367+00	t
2471	24.275	2026-01-30 08:25:28.438+00	t
2474	24.25	2026-01-30 08:25:37.548+00	t
2477	24.25	2026-01-30 08:25:46.691+00	t
2480	24.25	2026-01-30 08:25:55.765+00	t
2483	24.25	2026-01-30 08:26:04.909+00	t
2486	24.25	2026-01-30 08:26:14.055+00	t
2489	24.25	2026-01-30 08:26:23.2+00	t
2492	24.225	2026-01-30 08:26:32.344+00	t
2495	24.225	2026-01-30 08:26:41.415+00	t
2498	24.225	2026-01-30 08:26:50.451+00	t
2501	24.225	2026-01-30 08:26:59.524+00	t
2504	24.225	2026-01-30 08:27:08.558+00	t
2507	24.225	2026-01-30 08:27:17.629+00	t
2510	24.2	2026-01-30 08:27:26.698+00	t
2513	24.2	2026-01-30 08:27:35.768+00	t
2516	24.2	2026-01-30 08:27:44.909+00	t
2519	24.2	2026-01-30 08:27:53.979+00	t
2522	24.2	2026-01-30 08:28:05.562+00	t
2525	24.2	2026-01-30 08:28:12.191+00	t
2528	24.2	2026-01-30 08:28:21.262+00	t
2531	24.2	2026-01-30 08:28:30.297+00	t
2534	24.2	2026-01-30 08:28:39.332+00	t
2537	24.2	2026-01-30 08:28:48.403+00	t
2540	24.2	2026-01-30 08:28:57.476+00	t
2543	24.2	2026-01-30 08:29:06.477+00	t
2544	24.2	2026-01-30 08:29:09.489+00	t
2547	24.2	2026-01-30 08:29:18.524+00	t
2552	24.2	2026-01-30 08:29:33.618+00	t
2554	24.2	2026-01-30 08:29:39.605+00	t
2558	24.175	2026-01-30 08:29:51.688+00	t
2563	24.175	2026-01-30 08:30:06.712+00	t
2565	24.175	2026-01-30 08:30:12.771+00	t
2567	24.175	2026-01-30 08:30:18.758+00	t
2570	24.175	2026-01-30 08:30:27.793+00	t
2572	24.175	2026-01-30 08:30:33.818+00	t
2574	24.175	2026-01-30 08:30:39.877+00	t
2577	24.175	2026-01-30 08:30:48.877+00	t
2579	24.2	2026-01-30 08:30:54.901+00	t
2581	24.2	2026-01-30 08:31:00.924+00	t
2586	24.175	2026-01-30 08:31:15.983+00	t
2588	24.175	2026-01-30 08:31:22.874+00	t
2590	24.175	2026-01-30 08:31:28.065+00	t
2593	24.175	2026-01-30 08:31:37.064+00	t
2595	24.175	2026-01-30 08:31:43.089+00	t
2600	24.175	2026-01-30 08:31:58.183+00	t
2602	24.15	2026-01-30 08:32:04.208+00	t
2604	24.15	2026-01-30 08:32:10.267+00	t
2607	24.15	2026-01-30 08:32:19.34+00	t
2609	24.15	2026-01-30 08:32:25.366+00	t
2611	24.15	2026-01-30 08:32:31.389+00	t
2613	24.15	2026-01-30 08:32:37.45+00	t
2616	23.9	2026-01-30 08:32:46.521+00	t
2619	24.15	2026-01-30 08:32:55.595+00	t
2622	23.9	2026-01-30 08:33:04.702+00	t
2625	23.9	2026-01-30 08:33:13.812+00	t
2630	24.125	2026-01-30 08:33:28.908+00	t
2633	23.9	2026-01-30 08:33:38.015+00	t
2636	23.9	2026-01-30 08:33:47.051+00	t
2639	23.9	2026-01-30 08:33:56.124+00	t
2642	23.9	2026-01-30 08:34:05.196+00	t
2645	23.9	2026-01-30 08:34:14.269+00	t
2650	23.9	2026-01-30 08:34:29.403+00	t
2653	23.9	2026-01-30 08:34:38.406+00	t
2656	23.9	2026-01-30 08:34:47.443+00	t
2659	23.9	2026-01-30 08:34:56.516+00	t
2662	24.15	2026-01-30 08:35:05.518+00	t
2665	24.15	2026-01-30 08:35:14.589+00	t
2670	23.9	2026-01-30 08:35:29.613+00	t
2673	23.9	2026-01-30 08:35:38.685+00	t
2676	24.15	2026-01-30 08:35:47.759+00	t
2679	24.125	2026-01-30 08:35:56.797+00	t
2682	24.125	2026-01-30 08:36:05.87+00	t
2685	24.15	2026-01-30 08:36:14.905+00	t
2687	24.15	2026-01-30 08:36:20.892+00	t
2690	24.15	2026-01-30 08:36:29.928+00	t
2693	24.15	2026-01-30 08:36:38.964+00	t
2868	20.075	2026-02-02 01:52:54.903+00	f
3025	23.65	2026-02-02 06:06:54.828+00	f
3030	23.9	2026-02-02 06:07:09.912+00	f
3034	23.65	2026-02-02 06:07:21.958+00	f
3039	23.65	2026-02-02 06:07:37.064+00	f
3044	23.65	2026-02-02 06:07:52.145+00	f
3049	23.9	2026-02-02 06:08:07.229+00	f
3053	23.65	2026-02-02 06:08:19.276+00	f
3058	23.65	2026-02-02 06:08:34.361+00	f
3063	23.65	2026-02-02 06:08:49.45+00	f
3068	23.65	2026-02-02 06:09:04.487+00	f
3072	23.65	2026-02-02 06:09:16.538+00	f
3077	23.4	2026-02-02 06:09:31.625+00	f
3082	23.65	2026-02-02 06:09:46.663+00	f
3087	23.4	2026-02-02 06:10:01.75+00	f
3091	23.65	2026-02-02 06:10:13.846+00	f
3093	23.4	2026-02-02 06:10:19.924+00	f
3095	23.65	2026-02-02 06:10:30.149+00	f
3100	23.4	2026-02-02 06:10:45.293+00	f
3105	23.65	2026-02-02 06:11:00.469+00	f
3109	23.4	2026-02-02 06:11:12.609+00	f
3114	23.9	2026-02-02 06:11:27.785+00	f
3119	23.65	2026-02-02 06:11:42.959+00	f
3124	23.4	2026-02-02 06:11:58.134+00	f
3133	23.4	2026-02-02 06:12:25.456+00	f
3138	23.65	2026-02-02 06:12:40.586+00	f
3143	23.65	2026-02-02 06:12:55.74+00	f
3148	23.65	2026-02-02 06:13:10.777+00	f
3152	23.65	2026-02-02 06:13:22.826+00	f
3157	23.4	2026-02-02 06:13:37.913+00	f
3162	23.675	2026-02-02 06:13:53.019+00	f
3167	23.925	2026-02-02 06:14:08.15+00	f
3171	23.925	2026-02-02 06:14:20.196+00	f
3176	23.675	2026-02-02 06:14:35.282+00	f
3181	23.425	2026-02-02 06:14:50.386+00	f
3186	23.675	2026-02-02 06:15:05.467+00	f
3190	23.925	2026-02-02 06:15:17.56+00	f
3195	23.925	2026-02-02 06:15:32.689+00	f
3200	23.925	2026-02-02 06:15:47.769+00	f
3205	23.925	2026-02-02 06:16:02.947+00	f
3209	23.925	2026-02-02 06:16:15.042+00	f
3214	23.7	2026-02-02 06:16:30.222+00	f
3219	23.95	2026-02-02 06:16:45.4+00	f
3224	23.95	2026-02-02 06:17:00.579+00	f
3228	23.95	2026-02-02 06:17:12.723+00	f
3233	23.975	2026-02-02 06:17:27.901+00	f
3238	23.975	2026-02-02 06:17:43.03+00	f
3243	23.975	2026-02-02 06:17:58.206+00	f
3247	24.125	2026-02-02 06:35:33.329+00	f
3249	24.375	2026-02-02 06:35:39.384+00	f
3254	24.125	2026-02-02 06:35:54.522+00	f
3259	24.125	2026-02-02 06:36:09.692+00	f
3263	24.125	2026-02-02 06:36:21.826+00	f
3267	24.4	2026-02-02 06:36:33.919+00	f
3272	24.15	2026-02-02 06:36:49.09+00	f
3277	24.15	2026-02-02 06:37:04.269+00	f
3282	24.4	2026-02-02 06:37:19.45+00	f
3287	24.15	2026-02-02 06:37:34.63+00	f
2466	24.275	2026-01-30 08:25:13.305+00	t
2469	24.275	2026-01-30 08:25:22.379+00	t
2472	24.275	2026-01-30 08:25:31.487+00	t
2475	24.25	2026-01-30 08:25:40.595+00	t
2478	24.275	2026-01-30 08:25:49.739+00	t
2481	24.25	2026-01-30 08:25:58.813+00	t
2484	24.25	2026-01-30 08:26:07.957+00	t
2487	24.25	2026-01-30 08:26:17.104+00	t
2490	24.25	2026-01-30 08:26:26.248+00	t
2493	24.225	2026-01-30 08:26:35.356+00	t
2496	24.225	2026-01-30 08:26:44.391+00	t
2499	24.225	2026-01-30 08:26:53.498+00	t
2502	24.225	2026-01-30 08:27:02.535+00	t
2505	24.225	2026-01-30 08:27:11.605+00	t
2508	24.225	2026-01-30 08:27:20.604+00	t
2511	24.2	2026-01-30 08:27:29.745+00	t
2514	24.2	2026-01-30 08:27:38.815+00	t
2517	24.2	2026-01-30 08:27:47.957+00	t
2520	24.2	2026-01-30 08:27:57.026+00	t
2523	24.2	2026-01-30 08:28:06.643+00	t
2526	24.2	2026-01-30 08:28:15.239+00	t
2529	24.2	2026-01-30 08:28:24.31+00	t
2532	24.2	2026-01-30 08:28:33.345+00	t
2535	24.2	2026-01-30 08:28:42.379+00	t
2538	24.2	2026-01-30 08:28:51.453+00	t
2541	24.2	2026-01-30 08:29:00.452+00	t
2545	24.2	2026-01-30 08:29:12.5+00	t
2549	24.2	2026-01-30 08:29:24.583+00	t
2553	24.2	2026-01-30 08:29:36.594+00	t
2556	24.175	2026-01-30 08:29:45.629+00	t
2557	24.175	2026-01-30 08:29:48.64+00	t
2560	24.175	2026-01-30 08:29:57.676+00	t
2562	24.175	2026-01-30 08:30:03.736+00	t
2564	24.175	2026-01-30 08:30:09.723+00	t
2569	24.175	2026-01-30 08:30:24.782+00	t
2571	24.175	2026-01-30 08:30:30.842+00	t
2576	24.175	2026-01-30 08:30:45.866+00	t
2578	24.175	2026-01-30 08:30:51.889+00	t
2580	24.2	2026-01-30 08:30:57.912+00	t
2583	24.2	2026-01-30 08:31:06.947+00	t
2585	24.175	2026-01-30 08:31:12.972+00	t
2587	24.175	2026-01-30 08:31:18.995+00	t
2592	24.175	2026-01-30 08:31:34.053+00	t
2594	24.175	2026-01-30 08:31:40.112+00	t
2597	24.15	2026-01-30 08:31:49.148+00	t
2599	24.175	2026-01-30 08:31:55.135+00	t
2601	24.15	2026-01-30 08:32:01.159+00	t
2606	24.15	2026-01-30 08:32:16.291+00	t
2608	24.15	2026-01-30 08:32:22.316+00	t
2610	24.15	2026-01-30 08:32:28.341+00	t
2615	24.15	2026-01-30 08:32:43.51+00	t
2618	24.15	2026-01-30 08:32:52.619+00	t
2621	24.15	2026-01-30 08:33:01.69+00	t
2624	23.9	2026-01-30 08:33:10.763+00	t
2627	23.875	2026-01-30 08:33:19.872+00	t
2629	23.875	2026-01-30 08:33:25.932+00	t
2632	23.9	2026-01-30 08:33:35.666+00	t
2635	24.15	2026-01-30 08:33:44.04+00	t
2638	23.9	2026-01-30 08:33:53.147+00	t
2641	24.15	2026-01-30 08:34:02.22+00	t
2644	23.9	2026-01-30 08:34:11.221+00	t
2647	23.9	2026-01-30 08:34:20.331+00	t
2649	23.875	2026-01-30 08:34:26.355+00	t
2652	23.9	2026-01-30 08:34:35.429+00	t
2655	24.15	2026-01-30 08:34:44.431+00	t
2658	24.15	2026-01-30 08:34:53.468+00	t
2661	23.9	2026-01-30 08:35:02.54+00	t
2664	24.15	2026-01-30 08:35:11.541+00	t
2667	23.9	2026-01-30 08:35:20.576+00	t
2669	24.15	2026-01-30 08:35:26.602+00	t
2672	24.15	2026-01-30 08:35:35.709+00	t
2675	24.125	2026-01-30 08:35:44.71+00	t
2678	23.875	2026-01-30 08:35:53.82+00	t
2681	24.15	2026-01-30 08:36:02.822+00	t
2684	24.15	2026-01-30 08:36:11.857+00	t
2689	24.15	2026-01-30 08:36:26.917+00	t
2692	24.15	2026-01-30 08:36:35.952+00	t
2695	24.15	2026-01-30 08:36:45.023+00	t
2869	20.075	2026-02-02 01:52:57.891+00	f
2879	20.075	2026-02-02 01:53:28.011+00	f
3026	23.4	2026-02-02 06:06:57.815+00	f
3035	23.9	2026-02-02 06:07:24.994+00	f
3040	23.4	2026-02-02 06:07:40.101+00	f
3045	23.65	2026-02-02 06:07:55.182+00	f
3050	23.9	2026-02-02 06:08:10.266+00	f
3054	23.4	2026-02-02 06:08:22.312+00	f
3059	23.9	2026-02-02 06:08:37.398+00	f
3064	23.9	2026-02-02 06:08:52.437+00	f
3069	23.65	2026-02-02 06:09:07.525+00	f
3073	23.4	2026-02-02 06:09:19.576+00	f
3078	23.65	2026-02-02 06:09:34.612+00	f
3083	23.4	2026-02-02 06:09:49.699+00	f
3088	23.4	2026-02-02 06:10:04.737+00	f
3092	23.4	2026-02-02 06:10:16.882+00	f
3094	23.4	2026-02-02 06:10:22.935+00	f
3096	23.4	2026-02-02 06:10:33.151+00	f
3101	23.4	2026-02-02 06:10:48.328+00	f
3106	23.4	2026-02-02 06:11:03.503+00	f
3110	23.4	2026-02-02 06:11:15.643+00	f
3115	23.65	2026-02-02 06:11:30.82+00	f
3120	23.65	2026-02-02 06:11:45.994+00	f
3125	23.65	2026-02-02 06:12:01.169+00	f
3129	23.65	2026-02-02 06:12:13.31+00	f
3134	23.65	2026-02-02 06:12:28.492+00	f
3139	23.9	2026-02-02 06:12:43.622+00	f
3144	23.65	2026-02-02 06:12:58.727+00	f
3153	23.9	2026-02-02 06:13:25.863+00	f
3158	23.4	2026-02-02 06:13:40.9+00	f
3163	23.675	2026-02-02 06:13:56.03+00	f
3168	23.925	2026-02-02 06:14:11.137+00	f
3172	23.925	2026-02-02 06:14:23.233+00	f
3177	23.675	2026-02-02 06:14:38.268+00	f
3182	23.675	2026-02-02 06:14:53.421+00	f
3187	23.425	2026-02-02 06:15:08.502+00	f
3191	23.675	2026-02-02 06:15:20.595+00	f
3196	23.925	2026-02-02 06:15:35.725+00	f
3201	23.925	2026-02-02 06:15:50.805+00	f
3206	23.925	2026-02-02 06:16:05.983+00	f
3210	23.95	2026-02-02 06:16:18.077+00	f
3215	23.95	2026-02-02 06:16:33.256+00	f
3220	23.95	2026-02-02 06:16:48.438+00	f
3225	23.95	2026-02-02 06:17:03.615+00	f
3229	23.95	2026-02-02 06:17:15.759+00	f
3234	23.95	2026-02-02 06:17:30.937+00	f
3239	23.975	2026-02-02 06:17:46.066+00	f
3251	24.125	2026-02-02 06:35:45.421+00	f
3256	24.125	2026-02-02 06:36:00.59+00	f
3260	24.125	2026-02-02 06:36:12.725+00	f
3269	24.15	2026-02-02 06:36:39.989+00	f
3274	24.15	2026-02-02 06:36:55.163+00	f
3279	24.15	2026-02-02 06:37:10.342+00	f
3284	24.15	2026-02-02 06:37:25.52+00	f
3289	24.15	2026-02-02 06:37:40.701+00	f
3317	24.4	2026-02-02 06:39:08.633+00	f
3322	24.4	2026-02-02 06:39:23.809+00	f
3324	24.4	2026-02-02 06:39:29.879+00	f
2467	24.275	2026-01-30 08:25:16.317+00	t
2470	24.275	2026-01-30 08:25:25.427+00	t
2473	24.25	2026-01-30 08:25:34.499+00	t
2476	24.25	2026-01-30 08:25:43.644+00	t
2479	24.25	2026-01-30 08:25:52.787+00	t
2482	24.275	2026-01-30 08:26:01.86+00	t
2485	24.25	2026-01-30 08:26:11.006+00	t
2488	24.25	2026-01-30 08:26:20.152+00	t
2491	24.25	2026-01-30 08:26:29.296+00	t
2494	24.225	2026-01-30 08:26:38.367+00	t
2497	24.225	2026-01-30 08:26:47.44+00	t
2500	24.225	2026-01-30 08:26:56.547+00	t
2503	24.225	2026-01-30 08:27:05.663+00	t
2506	24.225	2026-01-30 08:27:14.581+00	t
2509	24.2	2026-01-30 08:27:23.651+00	t
2512	24.2	2026-01-30 08:27:32.793+00	t
2515	24.2	2026-01-30 08:27:41.862+00	t
2518	24.2	2026-01-30 08:27:50.932+00	t
2521	24.2	2026-01-30 08:28:00.073+00	t
2524	24.2	2026-01-30 08:28:09.144+00	t
2527	24.2	2026-01-30 08:28:18.251+00	t
2530	24.2	2026-01-30 08:28:27.286+00	t
2533	24.2	2026-01-30 08:28:36.321+00	t
2536	24.2	2026-01-30 08:28:45.355+00	t
2539	24.2	2026-01-30 08:28:54.428+00	t
2542	24.2	2026-01-30 08:29:03.501+00	t
2546	24.2	2026-01-30 08:29:15.512+00	t
2548	24.2	2026-01-30 08:29:21.535+00	t
2550	24.2	2026-01-30 08:29:27.559+00	t
2551	24.2	2026-01-30 08:29:30.57+00	t
2555	24.2	2026-01-30 08:29:42.653+00	t
2559	24.175	2026-01-30 08:29:54.664+00	t
2561	24.175	2026-01-30 08:30:00.688+00	t
2566	24.175	2026-01-30 08:30:15.747+00	t
2568	24.175	2026-01-30 08:30:21.806+00	t
2573	24.175	2026-01-30 08:30:36.829+00	t
2575	24.175	2026-01-30 08:30:42.854+00	t
2582	24.2	2026-01-30 08:31:03.936+00	t
2584	24.175	2026-01-30 08:31:09.96+00	t
2589	24.175	2026-01-30 08:31:25.017+00	t
2591	24.175	2026-01-30 08:31:31.041+00	t
2596	24.175	2026-01-30 08:31:46.099+00	t
2598	24.175	2026-01-30 08:31:52.124+00	t
2603	24.15	2026-01-30 08:32:07.219+00	t
2605	24.15	2026-01-30 08:32:13.315+00	t
2612	24.15	2026-01-30 08:32:34.401+00	t
2614	23.9	2026-01-30 08:32:40.461+00	t
2617	23.9	2026-01-30 08:32:49.57+00	t
2620	23.9	2026-01-30 08:32:58.643+00	t
2623	23.9	2026-01-30 08:33:07.751+00	t
2626	24.15	2026-01-30 08:33:16.86+00	t
2628	24.125	2026-01-30 08:33:22.884+00	t
2631	23.9	2026-01-30 08:33:31.919+00	t
2634	23.9	2026-01-30 08:33:41.063+00	t
2637	23.9	2026-01-30 08:33:50.099+00	t
2640	23.9	2026-01-30 08:33:59.172+00	t
2643	23.9	2026-01-30 08:34:08.245+00	t
2646	23.9	2026-01-30 08:34:17.281+00	t
2648	24.125	2026-01-30 08:34:23.307+00	t
2651	23.9	2026-01-30 08:34:32.38+00	t
2654	23.9	2026-01-30 08:34:41.455+00	t
2657	23.9	2026-01-30 08:34:50.492+00	t
2660	24.15	2026-01-30 08:34:59.493+00	t
2663	24.15	2026-01-30 08:35:08.53+00	t
2666	24.15	2026-01-30 08:35:17.565+00	t
2668	23.9	2026-01-30 08:35:23.625+00	t
2671	23.9	2026-01-30 08:35:32.661+00	t
2674	24.15	2026-01-30 08:35:41.733+00	t
2677	24.125	2026-01-30 08:35:50.771+00	t
2680	24.15	2026-01-30 08:35:59.847+00	t
2683	24.15	2026-01-30 08:36:08.846+00	t
2686	24.15	2026-01-30 08:36:17.882+00	t
2688	24.15	2026-01-30 08:36:24.176+00	t
2691	24.15	2026-01-30 08:36:32.976+00	t
2694	24.15	2026-01-30 08:36:41.975+00	t
2696	23.9	2026-01-30 08:36:47.999+00	t
2697	24.15	2026-01-30 08:36:51.047+00	t
2698	24.15	2026-01-30 08:36:54.023+00	t
2699	24.15	2026-01-30 08:36:57.035+00	t
2700	23.9	2026-01-30 08:37:00.046+00	t
2701	24.125	2026-01-30 08:37:03.094+00	t
2702	24.15	2026-01-30 08:37:06.142+00	t
2703	24.15	2026-01-30 08:37:09.119+00	t
2704	23.9	2026-01-30 08:37:12.13+00	t
2705	24.15	2026-01-30 08:37:15.178+00	t
2706	24.15	2026-01-30 08:37:18.226+00	t
2707	23.9	2026-01-30 08:37:21.202+00	t
2708	24.15	2026-01-30 08:37:24.25+00	t
2709	24.15	2026-01-30 08:37:27.305+00	t
2710	24.15	2026-01-30 08:37:30.238+00	t
2711	24.15	2026-01-30 08:37:33.249+00	t
2712	24.15	2026-01-30 08:37:36.297+00	t
2713	24.15	2026-01-30 08:37:39.273+00	t
2714	24.15	2026-01-30 08:37:42.284+00	t
2715	24.15	2026-01-30 08:37:45.332+00	t
2716	23.9	2026-01-30 08:37:48.308+00	t
2717	24.15	2026-01-30 08:37:51.357+00	t
2718	24.15	2026-01-30 08:37:54.333+00	t
2719	24.15	2026-01-30 08:37:57.38+00	t
2720	24.15	2026-01-30 08:38:00.356+00	t
2721	24.15	2026-01-30 08:38:03.404+00	t
2722	24.15	2026-01-30 08:38:06.38+00	t
2723	23.9	2026-01-30 08:38:09.392+00	t
2724	24.15	2026-01-30 08:38:12.44+00	t
2725	24.15	2026-01-30 08:38:15.416+00	t
2726	23.9	2026-01-30 08:38:18.428+00	t
2727	24.15	2026-01-30 08:38:21.476+00	t
2728	23.9	2026-01-30 08:38:24.452+00	t
2729	24.15	2026-01-30 08:38:27.501+00	t
2730	24.15	2026-01-30 08:38:30.476+00	t
2731	24.15	2026-01-30 08:38:33.524+00	t
2732	24.15	2026-01-30 08:38:36.501+00	t
2733	24.15	2026-01-30 08:38:39.512+00	t
2734	24.15	2026-01-30 08:38:42.56+00	t
2735	24.15	2026-01-30 08:38:45.536+00	t
2736	23.9	2026-01-30 08:38:48.547+00	t
2737	24.15	2026-01-30 08:38:51.595+00	t
2738	24.15	2026-01-30 08:38:54.607+00	t
2739	24.15	2026-01-30 08:38:57.619+00	t
2740	24.15	2026-01-30 08:39:00.63+00	t
2741	24.15	2026-01-30 08:39:03.678+00	t
2742	24.125	2026-01-30 08:39:06.654+00	t
2743	24.15	2026-01-30 08:39:09.703+00	t
2744	24.15	2026-01-30 08:39:12.678+00	t
2745	24.15	2026-01-30 08:39:15.726+00	t
2746	24.15	2026-01-30 08:39:18.703+00	t
2747	23.9	2026-01-30 08:39:21.75+00	t
2748	24.15	2026-01-30 08:39:24.728+00	t
2749	24.15	2026-01-30 08:39:27.74+00	t
2750	24.15	2026-01-30 08:39:30.751+00	t
2751	24.15	2026-01-30 08:39:33.799+00	t
2752	23.9	2026-01-30 08:39:36.775+00	t
2753	24.15	2026-01-30 08:39:39.823+00	t
2754	24.15	2026-01-30 08:39:42.799+00	t
2755	24.15	2026-01-30 08:39:45.811+00	t
2756	24.15	2026-01-30 08:39:48.822+00	t
2757	24.15	2026-01-30 08:39:51.87+00	t
2762	24.15	2026-01-30 08:40:06.893+00	t
2764	24.15	2026-01-30 08:40:12.917+00	t
2766	24.15	2026-01-30 08:40:18.94+00	t
2769	24.15	2026-01-30 08:40:27.976+00	t
2771	24.15	2026-01-30 08:40:34+00	t
2773	24.125	2026-01-30 08:40:40.059+00	t
2870	20.075	2026-02-02 01:53:00.928+00	f
2873	20.075	2026-02-02 01:53:10.674+00	f
2876	20.075	2026-02-02 01:53:19+00	f
2880	20.075	2026-02-02 01:53:32.072+00	f
3027	23.9	2026-02-02 06:07:00.851+00	f
3031	23.9	2026-02-02 06:07:12.898+00	f
3036	23.65	2026-02-02 06:07:28.004+00	f
3041	23.4	2026-02-02 06:07:43.086+00	f
3046	23.9	2026-02-02 06:07:58.169+00	f
3055	23.65	2026-02-02 06:08:25.348+00	f
3060	23.65	2026-02-02 06:08:40.387+00	f
3065	23.65	2026-02-02 06:08:55.475+00	f
3070	23.65	2026-02-02 06:09:10.513+00	f
3074	23.65	2026-02-02 06:09:22.563+00	f
3079	23.65	2026-02-02 06:09:37.65+00	f
3084	23.65	2026-02-02 06:09:52.688+00	f
3089	23.65	2026-02-02 06:10:07.774+00	f
3097	23.65	2026-02-02 06:10:36.186+00	f
3102	23.65	2026-02-02 06:10:51.364+00	f
3107	23.9	2026-02-02 06:11:06.538+00	f
3111	23.65	2026-02-02 06:11:18.678+00	f
3116	23.65	2026-02-02 06:11:33.854+00	f
3121	23.65	2026-02-02 06:11:49.028+00	f
3126	23.4	2026-02-02 06:12:04.204+00	f
3130	23.9	2026-02-02 06:12:16.348+00	f
3135	23.4	2026-02-02 06:12:31.527+00	f
3140	23.4	2026-02-02 06:12:46.632+00	f
3145	23.65	2026-02-02 06:13:01.765+00	f
3149	23.9	2026-02-02 06:13:13.813+00	f
3154	23.9	2026-02-02 06:13:28.852+00	f
3159	23.65	2026-02-02 06:13:43.935+00	f
3164	23.675	2026-02-02 06:13:59.067+00	f
3173	23.925	2026-02-02 06:14:26.22+00	f
3178	23.925	2026-02-02 06:14:41.305+00	f
3183	23.675	2026-02-02 06:14:56.409+00	f
3192	23.925	2026-02-02 06:15:23.63+00	f
3197	23.675	2026-02-02 06:15:38.711+00	f
3202	23.925	2026-02-02 06:15:53.841+00	f
3207	23.925	2026-02-02 06:16:08.97+00	f
3211	23.95	2026-02-02 06:16:21.114+00	f
3216	23.95	2026-02-02 06:16:36.292+00	f
3221	23.95	2026-02-02 06:16:51.473+00	f
3226	23.95	2026-02-02 06:17:06.651+00	f
3230	23.95	2026-02-02 06:17:18.795+00	f
3235	23.975	2026-02-02 06:17:33.972+00	f
3240	23.975	2026-02-02 06:17:49.102+00	f
3250	24.125	2026-02-02 06:35:42.386+00	f
3255	24.125	2026-02-02 06:35:57.556+00	f
3264	24.125	2026-02-02 06:36:24.86+00	f
3268	24.15	2026-02-02 06:36:36.955+00	f
3273	24.15	2026-02-02 06:36:52.124+00	f
3278	24.15	2026-02-02 06:37:07.305+00	f
3283	24.15	2026-02-02 06:37:22.484+00	f
3288	24.15	2026-02-02 06:37:37.665+00	f
3292	24.15	2026-02-02 06:37:49.794+00	f
3328	24.4	2026-02-02 06:39:42.021+00	f
3333	24.15	2026-02-02 06:39:57.196+00	f
3335	24.4	2026-02-02 06:40:03.266+00	f
3340	24.425	2026-02-02 06:40:18.442+00	f
3342	24.175	2026-02-02 06:40:24.511+00	f
3344	24.425	2026-02-02 06:40:30.584+00	f
3358	24.15	2026-02-02 06:41:16.027+00	f
3362	24.4	2026-02-02 06:41:28.077+00	f
3366	24.15	2026-02-02 06:41:40.223+00	f
3370	24.15	2026-02-02 06:41:52.366+00	f
3372	24.15	2026-02-02 06:42:08.451+00	f
3378	24.15	2026-02-02 06:42:19.691+00	f
3380	24.125	2026-02-02 06:42:25.762+00	f
3383	24.125	2026-02-02 06:42:34.871+00	f
3421	24.075	2026-02-02 06:44:30.192+00	f
3425	24.075	2026-02-02 06:44:42.336+00	f
3429	24.075	2026-02-02 06:44:54.48+00	f
3433	23.825	2026-02-02 06:45:09.711+00	f
3437	24.075	2026-02-02 06:45:18.77+00	f
3441	24.075	2026-02-02 06:45:31.646+00	f
3445	24.075	2026-02-02 06:45:43.058+00	f
3449	24.05	2026-02-02 06:45:55.201+00	f
3453	24.05	2026-02-02 06:46:07.346+00	f
3457	24.05	2026-02-02 06:46:19.49+00	f
3460	24.05	2026-02-02 06:46:29.829+00	f
3464	24.05	2026-02-02 06:46:40.742+00	f
3468	24.05	2026-02-02 06:46:52.886+00	f
3472	23.8	2026-02-02 06:47:05.029+00	f
3476	24.025	2026-02-02 06:47:17.127+00	f
3480	24.025	2026-02-02 06:47:29.178+00	f
3484	24.025	2026-02-02 06:47:41.228+00	f
3491	24.025	2026-02-02 06:48:02.48+00	f
3497	24.025	2026-02-02 06:48:20.652+00	f
3501	24.0	2026-02-02 06:48:39.618+00	f
3504	24.0	2026-02-02 06:48:47.533+00	f
3508	23.75	2026-02-02 06:48:56.938+00	f
3509	24.0	2026-02-02 06:48:59.973+00	f
3511	23.75	2026-02-02 06:49:06.045+00	f
3514	24.0	2026-02-02 06:49:15.761+00	f
3518	23.75	2026-02-02 06:49:27.296+00	f
3522	23.75	2026-02-02 06:49:39.442+00	f
3526	24.0	2026-02-02 06:49:51.586+00	f
3530	23.75	2026-02-02 06:50:03.733+00	f
3534	23.725	2026-02-02 06:50:15.832+00	f
3538	23.725	2026-02-02 06:50:27.927+00	f
3542	23.725	2026-02-02 06:50:41.867+00	f
3546	23.75	2026-02-02 06:50:52.216+00	f
3550	23.975	2026-02-02 06:51:04.311+00	f
3554	23.975	2026-02-02 06:51:16.382+00	f
3558	23.975	2026-02-02 06:51:28.429+00	f
3561	23.975	2026-02-02 06:51:37.464+00	f
3565	23.975	2026-02-02 06:51:49.535+00	f
3569	23.975	2026-02-02 06:52:01.584+00	f
3573	23.975	2026-02-02 06:52:14.444+00	f
3577	23.975	2026-02-02 06:52:25.653+00	f
3581	23.975	2026-02-02 06:52:40.481+00	f
3585	23.975	2026-02-02 06:53:02.629+00	f
3588	23.975	2026-02-02 06:53:04.853+00	f
3592	23.95	2026-02-02 06:53:16.808+00	f
3596	23.7	2026-02-02 06:53:31.91+00	f
3600	23.95	2026-02-02 06:53:41.089+00	f
3604	23.95	2026-02-02 06:53:53.228+00	f
3609	23.7	2026-02-02 06:54:08.388+00	f
3615	23.95	2026-02-02 06:54:32.535+00	f
3619	23.95	2026-02-02 06:54:44.578+00	f
3623	23.95	2026-02-02 06:54:56.633+00	f
3624	23.95	2026-02-02 06:54:59.637+00	f
3630	23.7	2026-02-02 06:55:37.488+00	f
3634	23.95	2026-02-02 06:55:56.27+00	f
3639	23.7	2026-02-02 06:56:04.613+00	f
3643	23.95	2026-02-02 06:56:16.853+00	f
3647	23.95	2026-02-02 06:56:28.885+00	f
3651	23.95	2026-02-02 06:56:41.022+00	f
3655	23.95	2026-02-02 06:56:53.157+00	f
2758	24.15	2026-01-30 08:39:54.846+00	t
2760	24.125	2026-01-30 08:40:00.905+00	t
2765	24.15	2026-01-30 08:40:15.929+00	t
2767	23.9	2026-01-30 08:40:21.988+00	t
2772	24.125	2026-01-30 08:40:37.011+00	t
2774	24.125	2026-01-30 08:40:43.107+00	t
2871	20.075	2026-02-02 01:53:05.073+00	f
2874	20.075	2026-02-02 01:53:13.768+00	f
2877	20.075	2026-02-02 01:53:21.988+00	f
2881	19.825	2026-02-02 01:53:34.148+00	f
3028	23.65	2026-02-02 06:07:03.888+00	f
3032	23.9	2026-02-02 06:07:15.936+00	f
3037	23.9	2026-02-02 06:07:31.04+00	f
3042	23.9	2026-02-02 06:07:46.122+00	f
3047	23.9	2026-02-02 06:08:01.206+00	f
3051	23.9	2026-02-02 06:08:13.252+00	f
3056	23.65	2026-02-02 06:08:28.336+00	f
3061	23.65	2026-02-02 06:08:43.424+00	f
3066	23.9	2026-02-02 06:08:58.463+00	f
3075	23.4	2026-02-02 06:09:25.6+00	f
3080	23.65	2026-02-02 06:09:40.637+00	f
3085	23.65	2026-02-02 06:09:55.726+00	f
3090	23.65	2026-02-02 06:10:10.81+00	f
3098	23.9	2026-02-02 06:10:39.224+00	f
3103	23.4	2026-02-02 06:10:54.398+00	f
3108	23.65	2026-02-02 06:11:09.573+00	f
3112	23.65	2026-02-02 06:11:21.714+00	f
3117	23.65	2026-02-02 06:11:36.889+00	f
3122	23.65	2026-02-02 06:11:52.064+00	f
3127	23.4	2026-02-02 06:12:07.238+00	f
3131	23.65	2026-02-02 06:12:19.385+00	f
3136	23.65	2026-02-02 06:12:34.563+00	f
3141	23.65	2026-02-02 06:12:49.668+00	f
3146	23.9	2026-02-02 06:13:04.752+00	f
3150	23.65	2026-02-02 06:13:16.802+00	f
3155	23.65	2026-02-02 06:13:31.889+00	f
3160	23.65	2026-02-02 06:13:46.971+00	f
3165	23.425	2026-02-02 06:14:02.077+00	f
3169	23.675	2026-02-02 06:14:14.173+00	f
3174	23.4	2026-02-02 06:14:29.256+00	f
3179	23.425	2026-02-02 06:14:44.315+00	f
3184	23.675	2026-02-02 06:14:59.447+00	f
3188	23.925	2026-02-02 06:15:11.538+00	f
3193	23.925	2026-02-02 06:15:26.666+00	f
3198	23.925	2026-02-02 06:15:41.746+00	f
3203	23.925	2026-02-02 06:15:56.876+00	f
3212	23.95	2026-02-02 06:16:24.15+00	f
3217	23.95	2026-02-02 06:16:39.329+00	f
3222	23.95	2026-02-02 06:16:54.509+00	f
3227	23.95	2026-02-02 06:17:09.687+00	f
3231	23.95	2026-02-02 06:17:21.83+00	f
3236	23.975	2026-02-02 06:17:37.007+00	f
3241	23.975	2026-02-02 06:17:52.137+00	f
3245	24.125	2026-02-02 06:35:27.314+00	f
3252	24.125	2026-02-02 06:35:48.454+00	f
3257	24.125	2026-02-02 06:36:03.623+00	f
3261	24.125	2026-02-02 06:36:15.759+00	f
3265	24.125	2026-02-02 06:36:27.904+00	f
3270	24.15	2026-02-02 06:36:43.023+00	f
3275	24.15	2026-02-02 06:36:58.198+00	f
3280	24.4	2026-02-02 06:37:13.378+00	f
3285	24.15	2026-02-02 06:37:28.557+00	f
3290	24.15	2026-02-02 06:37:43.738+00	f
3348	24.175	2026-02-02 06:40:44.496+00	f
3353	24.15	2026-02-02 06:40:57.902+00	f
3356	24.425	2026-02-02 06:41:14.337+00	f
3360	24.15	2026-02-02 06:41:22.052+00	f
3364	24.4	2026-02-02 06:41:34.149+00	f
3368	24.15	2026-02-02 06:41:50.769+00	f
3371	24.15	2026-02-02 06:41:55.402+00	f
3374	24.15	2026-02-02 06:42:10.828+00	f
3376	24.15	2026-02-02 06:42:13.981+00	f
3382	24.125	2026-02-02 06:42:31.834+00	f
3385	24.125	2026-02-02 06:42:40.943+00	f
3436	24.075	2026-02-02 06:45:17.238+00	f
3440	24.075	2026-02-02 06:45:29.572+00	f
3444	24.075	2026-02-02 06:45:40.308+00	f
3448	24.05	2026-02-02 06:45:52.166+00	f
3452	24.05	2026-02-02 06:46:04.784+00	f
3456	24.05	2026-02-02 06:46:16.454+00	f
3459	24.05	2026-02-02 06:46:27.548+00	f
3463	24.05	2026-02-02 06:46:37.706+00	f
3467	24.05	2026-02-02 06:46:49.849+00	f
3471	24.05	2026-02-02 06:47:03.122+00	f
3475	24.025	2026-02-02 06:47:14.089+00	f
3479	24.025	2026-02-02 06:47:26.14+00	f
3483	23.775	2026-02-02 06:47:38.191+00	f
3487	24.025	2026-02-02 06:47:50.336+00	f
3490	24.025	2026-02-02 06:47:59.444+00	f
3493	23.775	2026-02-02 06:48:08.552+00	f
3496	24.025	2026-02-02 06:48:17.614+00	f
3500	23.775	2026-02-02 06:48:37.418+00	f
3507	24.0	2026-02-02 06:48:53.901+00	f
3512	23.75	2026-02-02 06:49:09.081+00	f
3516	24.0	2026-02-02 06:49:21.226+00	f
3520	23.75	2026-02-02 06:49:33.369+00	f
3524	23.75	2026-02-02 06:49:45.514+00	f
3528	23.75	2026-02-02 06:49:57.66+00	f
3532	23.725	2026-02-02 06:50:09.806+00	f
3536	23.725	2026-02-02 06:50:21.856+00	f
3540	23.725	2026-02-02 06:50:35.039+00	f
3544	23.725	2026-02-02 06:50:46.145+00	f
3548	23.975	2026-02-02 06:50:58.239+00	f
3552	23.975	2026-02-02 06:51:10.419+00	f
3556	23.975	2026-02-02 06:51:22.405+00	f
3562	23.975	2026-02-02 06:51:40.507+00	f
3564	23.975	2026-02-02 06:51:46.499+00	f
3568	23.975	2026-02-02 06:51:58.546+00	f
3572	23.975	2026-02-02 06:52:14.261+00	f
3576	23.975	2026-02-02 06:52:22.666+00	f
3580	23.975	2026-02-02 06:52:34.689+00	f
3584	23.975	2026-02-02 06:52:49.586+00	f
3591	23.975	2026-02-02 06:53:13.773+00	f
3595	23.95	2026-02-02 06:53:25.913+00	f
3599	23.95	2026-02-02 06:53:38.054+00	f
3603	23.95	2026-02-02 06:53:50.194+00	f
3607	23.95	2026-02-02 06:54:02.333+00	f
3608	23.95	2026-02-02 06:54:05.375+00	f
3613	23.95	2026-02-02 06:54:26.48+00	f
3614	23.95	2026-02-02 06:54:29.522+00	f
3620	23.7	2026-02-02 06:54:47.614+00	f
3621	23.95	2026-02-02 06:54:50.609+00	f
3626	23.45	2026-02-02 06:55:05.708+00	f
3627	23.95	2026-02-02 06:55:08.751+00	f
3631	23.45	2026-02-02 06:55:40.481+00	f
3632	23.7	2026-02-02 06:55:43.493+00	f
3637	23.95	2026-02-02 06:55:59.564+00	f
3641	23.95	2026-02-02 06:56:10.681+00	f
3645	23.95	2026-02-02 06:56:22.816+00	f
3649	23.95	2026-02-02 06:56:34.953+00	f
3653	23.7	2026-02-02 06:56:47.09+00	f
3657	23.95	2026-02-02 06:57:01.54+00	f
3661	23.975	2026-02-02 06:57:15.4+00	f
3665	23.975	2026-02-02 06:57:23.508+00	f
3669	23.975	2026-02-02 06:57:35.649+00	f
3670	23.975	2026-02-02 06:57:38.683+00	f
2759	24.15	2026-01-30 08:39:57.858+00	t
2761	24.15	2026-01-30 08:40:03.882+00	t
2763	24.15	2026-01-30 08:40:09.941+00	t
2768	24.15	2026-01-30 08:40:24.965+00	t
2770	24.15	2026-01-30 08:40:31.024+00	t
2775	24.125	2026-01-30 08:40:46.084+00	t
2872	20.075	2026-02-02 01:53:10.602+00	f
2875	20.075	2026-02-02 01:53:15.963+00	f
2878	20.075	2026-02-02 01:53:25.024+00	f
2882	19.8	2026-02-02 01:53:37.072+00	f
3029	23.9	2026-02-02 06:07:06.875+00	f
3033	23.9	2026-02-02 06:07:18.922+00	f
3038	23.9	2026-02-02 06:07:34.077+00	f
3043	23.9	2026-02-02 06:07:49.159+00	f
3048	23.9	2026-02-02 06:08:04.243+00	f
3052	23.65	2026-02-02 06:08:16.29+00	f
3057	23.65	2026-02-02 06:08:31.373+00	f
3062	23.9	2026-02-02 06:08:46.412+00	f
3067	23.4	2026-02-02 06:09:01.5+00	f
3071	23.65	2026-02-02 06:09:13.549+00	f
3076	23.9	2026-02-02 06:09:28.588+00	f
3081	23.65	2026-02-02 06:09:43.675+00	f
3086	23.65	2026-02-02 06:09:58.713+00	f
3099	23.65	2026-02-02 06:10:42.258+00	f
3104	23.65	2026-02-02 06:10:57.433+00	f
3113	23.65	2026-02-02 06:11:24.749+00	f
3118	23.4	2026-02-02 06:11:39.923+00	f
3123	23.4	2026-02-02 06:11:55.098+00	f
3128	23.65	2026-02-02 06:12:10.274+00	f
3132	23.65	2026-02-02 06:12:22.421+00	f
3137	23.4	2026-02-02 06:12:37.551+00	f
3142	23.65	2026-02-02 06:12:52.703+00	f
3147	23.65	2026-02-02 06:13:07.789+00	f
3151	23.65	2026-02-02 06:13:19.839+00	f
3156	23.65	2026-02-02 06:13:34.876+00	f
3161	23.9	2026-02-02 06:13:50.008+00	f
3166	23.925	2026-02-02 06:14:05.113+00	f
3170	23.675	2026-02-02 06:14:17.159+00	f
3175	23.9	2026-02-02 06:14:32.244+00	f
3180	23.675	2026-02-02 06:14:47.35+00	f
3185	23.425	2026-02-02 06:15:02.433+00	f
3189	23.675	2026-02-02 06:15:14.524+00	f
3194	23.925	2026-02-02 06:15:29.652+00	f
3199	23.925	2026-02-02 06:15:44.782+00	f
3204	23.925	2026-02-02 06:15:59.912+00	f
3208	23.925	2026-02-02 06:16:12.006+00	f
3213	23.95	2026-02-02 06:16:27.185+00	f
3218	23.95	2026-02-02 06:16:42.364+00	f
3223	23.95	2026-02-02 06:16:57.544+00	f
3232	23.95	2026-02-02 06:17:24.866+00	f
3237	23.975	2026-02-02 06:17:39.994+00	f
3242	23.975	2026-02-02 06:17:55.172+00	f
3244	24.125	2026-02-02 06:35:24.27+00	f
3246	24.125	2026-02-02 06:35:30.327+00	f
3248	23.875	2026-02-02 06:35:36.373+00	f
3253	24.125	2026-02-02 06:35:51.488+00	f
3258	24.375	2026-02-02 06:36:06.657+00	f
3262	24.125	2026-02-02 06:36:18.792+00	f
3266	24.15	2026-02-02 06:36:30.917+00	f
3271	24.15	2026-02-02 06:36:46.057+00	f
3276	24.15	2026-02-02 06:37:01.234+00	f
3281	24.15	2026-02-02 06:37:16.414+00	f
3286	24.15	2026-02-02 06:37:31.593+00	f
3386	24.125	2026-02-02 06:42:50.894+00	f
3390	24.125	2026-02-02 06:42:59.291+00	f
3394	24.125	2026-02-02 06:43:08.267+00	f
3398	24.1	2026-02-02 06:43:20.411+00	f
3402	24.1	2026-02-02 06:43:32.557+00	f
3406	23.85	2026-02-02 06:43:44.7+00	f
3410	24.1	2026-02-02 06:43:56.795+00	f
3414	24.075	2026-02-02 06:44:08.939+00	f
3418	24.075	2026-02-02 06:44:21.083+00	f
3422	24.075	2026-02-02 06:44:33.227+00	f
3426	24.075	2026-02-02 06:44:45.373+00	f
3430	24.075	2026-02-02 06:44:57.516+00	f
3434	24.075	2026-02-02 06:45:09.817+00	f
3438	24.075	2026-02-02 06:45:21.806+00	f
3442	24.075	2026-02-02 06:45:33.95+00	f
3446	24.05	2026-02-02 06:45:46.094+00	f
3450	24.05	2026-02-02 06:45:58.238+00	f
3454	24.05	2026-02-02 06:46:10.381+00	f
3461	24.05	2026-02-02 06:46:31.634+00	f
3465	24.05	2026-02-02 06:46:43.778+00	f
3469	24.05	2026-02-02 06:46:55.923+00	f
3473	24.05	2026-02-02 06:47:09.159+00	f
3477	24.025	2026-02-02 06:47:20.115+00	f
3481	24.025	2026-02-02 06:47:32.165+00	f
3485	23.775	2026-02-02 06:47:44.264+00	f
3488	24.025	2026-02-02 06:47:53.371+00	f
3494	23.775	2026-02-02 06:48:11.589+00	f
3498	24.025	2026-02-02 06:48:33.649+00	f
3502	23.75	2026-02-02 06:48:42.71+00	f
3505	23.75	2026-02-02 06:48:49.644+00	f
3515	23.75	2026-02-02 06:49:18.19+00	f
3519	23.75	2026-02-02 06:49:30.332+00	f
3523	24.0	2026-02-02 06:49:42.479+00	f
3527	24.0	2026-02-02 06:49:54.623+00	f
3531	23.725	2026-02-02 06:50:06.77+00	f
3535	23.725	2026-02-02 06:50:18.819+00	f
3539	23.725	2026-02-02 06:50:30.962+00	f
3543	23.975	2026-02-02 06:50:43.11+00	f
3547	24.0	2026-02-02 06:50:55.253+00	f
3551	23.975	2026-02-02 06:51:07.347+00	f
3555	23.975	2026-02-02 06:51:19.418+00	f
3559	23.975	2026-02-02 06:51:31.472+00	f
3563	23.975	2026-02-02 06:51:43.493+00	f
3567	23.975	2026-02-02 06:51:55.559+00	f
3571	23.975	2026-02-02 06:52:07.581+00	f
3575	23.975	2026-02-02 06:52:20.273+00	f
3579	23.975	2026-02-02 06:52:31.702+00	f
3583	23.975	2026-02-02 06:52:46.549+00	f
3587	23.95	2026-02-02 06:53:04.769+00	f
3590	23.975	2026-02-02 06:53:10.736+00	f
3594	23.95	2026-02-02 06:53:22.878+00	f
3598	23.95	2026-02-02 06:53:35.02+00	f
3602	23.7	2026-02-02 06:53:47.159+00	f
3606	23.95	2026-02-02 06:53:59.298+00	f
3611	23.95	2026-02-02 06:54:20.456+00	f
3618	23.95	2026-02-02 06:54:41.572+00	f
3625	23.95	2026-02-02 06:55:02.674+00	f
3629	23.7	2026-02-02 06:55:34.402+00	f
3635	23.95	2026-02-02 06:55:57.39+00	f
3636	23.95	2026-02-02 06:55:57.509+00	f
3640	23.7	2026-02-02 06:56:07.647+00	f
3644	23.95	2026-02-02 06:56:19.782+00	f
3648	23.7	2026-02-02 06:56:31.919+00	f
3652	23.7	2026-02-02 06:56:44.056+00	f
3656	23.7	2026-02-02 06:57:01.154+00	f
3659	23.7	2026-02-02 06:57:05.877+00	f
3660	23.95	2026-02-02 06:57:08.332+00	f
3663	23.975	2026-02-02 06:57:17.438+00	f
3664	23.975	2026-02-02 06:57:20.473+00	f
3667	23.725	2026-02-02 06:57:29.58+00	f
3668	23.975	2026-02-02 06:57:32.614+00	f
3671	23.975	2026-02-02 06:57:41.718+00	f
3672	23.975	2026-02-02 06:57:44.754+00	f
3673	23.975	2026-02-02 06:57:47.789+00	f
3677	23.975	2026-02-02 06:58:09.941+00	f
3681	23.975	2026-02-02 06:58:15.104+00	f
3685	24.0	2026-02-02 06:58:36.07+00	f
3689	24.0	2026-02-02 06:58:48.252+00	f
3694	23.975	2026-02-02 06:59:01.946+00	f
3698	24.0	2026-02-02 06:59:09.529+00	f
3702	24.0	2026-02-02 06:59:21.624+00	f
3706	24.0	2026-02-02 06:59:33.718+00	f
3710	24.0	2026-02-02 06:59:45.862+00	f
3714	24.0	2026-02-02 06:59:57.96+00	f
3718	24.0	2026-02-02 07:00:10.004+00	f
3722	24.0	2026-02-02 07:00:22.148+00	f
3726	24.0	2026-02-02 07:00:34.243+00	f
3730	24.0	2026-02-02 07:00:46.385+00	f
3734	24.0	2026-02-02 07:00:58.481+00	f
3738	24.0	2026-02-02 07:01:10.58+00	f
3744	24.0	2026-02-02 07:01:28.674+00	f
3756	24.0	2026-02-02 07:02:04.939+00	f
3760	24.0	2026-02-02 07:02:17.082+00	f
3764	24.0	2026-02-02 07:02:29.177+00	f
3767	24.0	2026-02-02 07:02:38.285+00	f
3770	24.0	2026-02-02 07:02:47.394+00	f
3773	24.0	2026-02-02 07:02:56.502+00	f
3776	24.0	2026-02-02 07:03:05.611+00	f
3779	24.0	2026-02-02 07:03:14.719+00	f
3782	24.0	2026-02-02 07:03:23.827+00	f
3785	24.0	2026-02-02 07:03:32.933+00	f
3788	24.0	2026-02-02 07:03:41.993+00	f
4639	24.55	2026-02-02 07:46:52.13+00	f
4643	24.55	2026-02-02 07:47:04.27+00	f
4647	24.575	2026-02-02 07:47:16.41+00	f
4651	24.55	2026-02-02 07:47:28.552+00	f
4655	24.55	2026-02-02 07:47:40.692+00	f
4659	24.575	2026-02-02 07:47:52.832+00	f
4663	24.575	2026-02-02 07:48:04.973+00	f
4667	24.575	2026-02-02 07:48:17.114+00	f
4671	24.575	2026-02-02 07:48:29.254+00	f
4675	24.575	2026-02-02 07:48:41.394+00	f
4679	24.575	2026-02-02 07:48:53.535+00	f
4683	24.575	2026-02-02 07:49:05.676+00	f
4687	24.575	2026-02-02 07:49:17.816+00	f
4691	24.575	2026-02-02 07:49:29.957+00	f
4695	24.575	2026-02-02 07:49:42.097+00	f
4699	24.575	2026-02-02 07:49:54.239+00	f
4703	24.575	2026-02-02 07:50:06.379+00	f
4707	24.575	2026-02-02 07:50:18.519+00	f
4711	24.575	2026-02-02 07:50:30.659+00	f
4715	24.575	2026-02-02 07:50:42.801+00	f
4719	24.575	2026-02-02 07:50:54.941+00	f
4723	24.575	2026-02-02 07:51:07.081+00	f
4727	24.575	2026-02-02 07:51:19.222+00	f
4731	24.575	2026-02-02 07:51:31.363+00	f
4735	24.575	2026-02-02 07:51:43.503+00	f
4949	24.55	2026-02-02 08:02:32.932+00	f
4953	24.55	2026-02-02 08:02:45.072+00	f
4957	24.525	2026-02-02 08:02:57.212+00	f
4961	24.55	2026-02-02 08:03:09.306+00	f
4965	24.55	2026-02-02 08:03:21.444+00	f
4972	24.525	2026-02-02 08:03:42.669+00	f
4976	24.525	2026-02-02 08:03:54.764+00	f
4980	24.525	2026-02-02 08:04:06.906+00	f
4984	24.5	2026-02-02 08:04:18.999+00	f
4988	24.5	2026-02-02 08:04:31.093+00	f
4992	24.5	2026-02-02 08:04:43.236+00	f
4996	24.475	2026-02-02 08:04:55.331+00	f
5000	24.475	2026-02-02 08:05:07.474+00	f
5004	24.475	2026-02-02 08:05:19.619+00	f
5008	24.7	2026-02-02 08:05:31.763+00	f
5012	24.7	2026-02-02 08:05:43.907+00	f
5016	24.45	2026-02-02 08:05:56.031+00	f
5020	24.45	2026-02-02 08:06:08.105+00	f
5023	24.45	2026-02-02 08:06:17.196+00	f
5026	24.45	2026-02-02 08:06:26.254+00	f
5030	24.45	2026-02-02 08:06:38.352+00	f
5034	24.45	2026-02-02 08:06:50.45+00	f
5038	24.45	2026-02-02 08:07:02.548+00	f
5042	24.425	2026-02-02 08:07:14.595+00	f
5046	24.175	2026-02-02 08:07:26.621+00	f
5050	24.425	2026-02-02 08:07:38.669+00	f
5054	24.425	2026-02-02 08:07:50.719+00	f
5061	24.425	2026-02-02 08:08:11.831+00	f
5064	24.425	2026-02-02 08:08:20.868+00	f
5067	24.4	2026-02-02 08:08:29.905+00	f
5070	24.15	2026-02-02 08:08:38.92+00	f
5073	24.4	2026-02-02 08:08:47.983+00	f
5076	24.425	2026-02-02 08:08:56.996+00	f
5080	24.425	2026-02-02 08:09:09.07+00	f
5084	24.425	2026-02-02 08:09:21.094+00	f
5088	24.175	2026-02-02 08:09:33.192+00	f
5092	24.4	2026-02-02 08:09:45.244+00	f
5095	24.15	2026-02-02 08:09:54.351+00	f
5099	24.4	2026-02-02 08:10:06.496+00	f
5103	24.15	2026-02-02 08:10:18.642+00	f
5107	24.15	2026-02-02 08:10:30.785+00	f
5111	24.4	2026-02-02 08:10:42.931+00	f
5121	24.4	2026-02-02 08:11:13.291+00	f
5124	24.15	2026-02-02 08:11:22.398+00	f
5127	24.15	2026-02-02 08:11:31.507+00	f
5130	24.15	2026-02-02 08:11:40.615+00	f
5133	24.15	2026-02-02 08:11:49.675+00	f
5141	24.15	2026-02-02 08:12:13.914+00	f
5145	24.15	2026-02-02 08:12:31.424+00	f
5149	24.15	2026-02-02 08:12:43.568+00	f
5153	24.15	2026-02-02 08:12:55.748+00	f
5157	24.15	2026-02-02 08:13:07.932+00	f
5161	24.4	2026-02-02 08:13:26.135+00	f
5165	24.4	2026-02-02 08:13:38.321+00	f
5169	24.15	2026-02-02 08:13:56.637+00	f
5176	24.125	2026-02-02 08:14:17.836+00	f
5180	24.125	2026-02-02 08:14:29.971+00	f
5184	24.15	2026-02-02 08:14:42.107+00	f
5188	24.15	2026-02-02 08:14:54.242+00	f
5192	24.4	2026-02-02 08:15:06.379+00	f
5196	24.4	2026-02-02 08:15:18.515+00	f
5200	24.15	2026-02-02 08:15:30.65+00	f
5204	24.4	2026-02-02 08:15:42.795+00	f
5208	24.15	2026-02-02 08:15:54.937+00	f
5212	24.4	2026-02-02 08:16:07.077+00	f
5216	24.4	2026-02-02 08:16:19.217+00	f
5220	24.4	2026-02-02 08:16:31.357+00	f
5221	24.4	2026-02-02 08:16:34.393+00	f
5224	24.15	2026-02-02 08:16:43.499+00	f
5225	24.15	2026-02-02 08:16:46.533+00	f
5228	24.65	2026-02-02 08:16:55.639+00	f
5229	24.15	2026-02-02 08:16:58.675+00	f
5232	24.4	2026-02-02 08:17:07.779+00	f
5233	24.4	2026-02-02 08:17:10.815+00	f
5236	24.4	2026-02-02 08:17:19.92+00	f
5237	24.4	2026-02-02 08:17:22.955+00	f
5240	24.15	2026-02-02 08:17:32.061+00	f
5241	24.4	2026-02-02 08:17:35.097+00	f
5244	24.4	2026-02-02 08:17:44.201+00	f
5245	24.4	2026-02-02 08:17:47.237+00	f
5246	24.15	2026-02-02 08:17:50.272+00	f
5247	24.15	2026-02-02 08:17:53.307+00	f
3674	23.975	2026-02-02 06:57:50.824+00	f
3678	23.975	2026-02-02 06:58:10.052+00	f
3682	23.725	2026-02-02 06:58:18.14+00	f
3686	24.0	2026-02-02 06:58:36.28+00	f
3690	24.0	2026-02-02 06:58:50.495+00	f
3695	23.975	2026-02-02 06:59:02.023+00	f
3699	24.0	2026-02-02 06:59:12.516+00	f
3703	24.0	2026-02-02 06:59:24.66+00	f
3707	24.0	2026-02-02 06:59:36.755+00	f
3711	24.0	2026-02-02 06:59:48.898+00	f
3715	24.0	2026-02-02 07:00:03.436+00	f
3719	24.0	2026-02-02 07:00:13.041+00	f
3723	24.0	2026-02-02 07:00:25.184+00	f
3727	24.0	2026-02-02 07:00:37.278+00	f
3731	24.0	2026-02-02 07:00:49.372+00	f
3735	23.75	2026-02-02 07:01:01.516+00	f
3741	24.0	2026-02-02 07:01:19.661+00	f
3746	24.0	2026-02-02 07:01:34.745+00	f
3747	24.0	2026-02-02 07:01:37.739+00	f
3750	24.0	2026-02-02 07:01:53.844+00	f
3753	24.0	2026-02-02 07:01:59.064+00	f
3757	24.0	2026-02-02 07:02:07.975+00	f
3759	24.0	2026-02-02 07:02:14.046+00	f
3762	24.0	2026-02-02 07:02:23.106+00	f
3765	24.0	2026-02-02 07:02:32.32+00	f
3771	24.0	2026-02-02 07:02:50.431+00	f
3777	24.0	2026-02-02 07:03:08.648+00	f
3780	24.0	2026-02-02 07:03:17.754+00	f
3783	24.0	2026-02-02 07:03:26.862+00	f
3786	24.0	2026-02-02 07:03:35.969+00	f
3789	24.0	2026-02-02 07:03:45.029+00	f
4640	24.55	2026-02-02 07:46:55.165+00	f
4644	24.55	2026-02-02 07:47:07.305+00	f
4648	24.575	2026-02-02 07:47:19.446+00	f
4652	24.55	2026-02-02 07:47:31.587+00	f
4656	24.575	2026-02-02 07:47:43.727+00	f
4660	24.575	2026-02-02 07:47:55.869+00	f
4664	24.575	2026-02-02 07:48:08.008+00	f
4668	24.575	2026-02-02 07:48:20.148+00	f
4672	24.575	2026-02-02 07:48:32.29+00	f
4676	24.575	2026-02-02 07:48:44.43+00	f
4680	24.575	2026-02-02 07:48:56.57+00	f
4684	24.575	2026-02-02 07:49:08.711+00	f
4688	24.575	2026-02-02 07:49:20.852+00	f
4692	24.575	2026-02-02 07:49:32.992+00	f
4696	24.575	2026-02-02 07:49:45.133+00	f
4700	24.575	2026-02-02 07:49:57.273+00	f
4704	24.575	2026-02-02 07:50:09.414+00	f
4708	24.575	2026-02-02 07:50:23.25+00	f
4712	24.575	2026-02-02 07:50:33.695+00	f
4716	24.575	2026-02-02 07:50:45.836+00	f
4720	24.575	2026-02-02 07:50:57.977+00	f
4724	24.575	2026-02-02 07:51:10.117+00	f
4728	24.575	2026-02-02 07:51:22.257+00	f
4732	24.575	2026-02-02 07:51:34.398+00	f
4736	24.575	2026-02-02 07:51:46.539+00	f
4954	24.55	2026-02-02 08:02:48.107+00	f
4958	24.525	2026-02-02 08:03:00.248+00	f
4962	24.55	2026-02-02 08:03:12.34+00	f
4966	24.55	2026-02-02 08:03:24.48+00	f
4969	24.55	2026-02-02 08:03:33.592+00	f
4973	24.525	2026-02-02 08:03:45.705+00	f
4977	24.525	2026-02-02 08:03:57.799+00	f
4981	24.525	2026-02-02 08:04:09.942+00	f
4985	24.5	2026-02-02 08:04:22.035+00	f
4989	24.5	2026-02-02 08:04:34.129+00	f
4993	24.5	2026-02-02 08:04:46.272+00	f
4997	24.475	2026-02-02 08:04:58.366+00	f
5001	24.475	2026-02-02 08:05:10.512+00	f
5005	24.475	2026-02-02 08:05:22.654+00	f
5009	24.45	2026-02-02 08:05:34.799+00	f
5013	24.45	2026-02-02 08:05:46.945+00	f
5017	24.2	2026-02-02 08:05:59.042+00	f
5021	24.45	2026-02-02 08:06:11.116+00	f
5024	24.45	2026-02-02 08:06:20.209+00	f
5027	24.45	2026-02-02 08:06:29.291+00	f
5031	24.45	2026-02-02 08:06:41.338+00	f
5035	24.2	2026-02-02 08:06:53.436+00	f
5039	24.425	2026-02-02 08:07:05.534+00	f
5043	24.425	2026-02-02 08:07:17.584+00	f
5047	24.425	2026-02-02 08:07:29.632+00	f
5051	24.175	2026-02-02 08:07:41.707+00	f
5055	24.425	2026-02-02 08:07:53.756+00	f
5058	24.425	2026-02-02 08:08:02.793+00	f
5071	24.4	2026-02-02 08:08:41.957+00	f
5074	24.175	2026-02-02 08:08:50.972+00	f
5077	24.425	2026-02-02 08:09:00.033+00	f
5081	24.175	2026-02-02 08:09:12.059+00	f
5085	24.425	2026-02-02 08:09:24.131+00	f
5089	24.425	2026-02-02 08:09:36.23+00	f
5093	24.4	2026-02-02 08:09:48.28+00	f
5096	24.15	2026-02-02 08:09:57.388+00	f
5100	24.15	2026-02-02 08:10:09.532+00	f
5104	24.15	2026-02-02 08:10:21.677+00	f
5108	24.15	2026-02-02 08:10:33.822+00	f
5112	24.15	2026-02-02 08:10:45.966+00	f
5115	24.15	2026-02-02 08:10:55.074+00	f
5118	24.15	2026-02-02 08:11:04.182+00	f
5131	24.15	2026-02-02 08:11:43.651+00	f
5134	24.15	2026-02-02 08:11:52.71+00	f
5139	24.4	2026-02-02 08:12:07.84+00	f
5143	24.15	2026-02-02 08:12:19.985+00	f
5147	24.15	2026-02-02 08:12:37.487+00	f
5151	24.15	2026-02-02 08:12:49.656+00	f
5155	24.15	2026-02-02 08:13:01.841+00	f
5159	24.15	2026-02-02 08:13:14.022+00	f
5163	24.15	2026-02-02 08:13:32.225+00	f
5167	24.15	2026-02-02 08:13:44.344+00	f
5171	24.15	2026-02-02 08:14:02.709+00	f
5174	24.125	2026-02-02 08:14:11.799+00	f
5178	24.375	2026-02-02 08:14:23.904+00	f
5182	24.15	2026-02-02 08:14:36.039+00	f
5186	24.15	2026-02-02 08:14:48.174+00	f
5190	24.15	2026-02-02 08:15:00.309+00	f
5194	24.15	2026-02-02 08:15:12.446+00	f
5198	24.4	2026-02-02 08:15:24.583+00	f
5202	24.15	2026-02-02 08:15:36.725+00	f
5206	24.65	2026-02-02 08:15:48.866+00	f
5210	24.15	2026-02-02 08:16:01.006+00	f
5214	24.15	2026-02-02 08:16:13.146+00	f
5218	24.15	2026-02-02 08:16:25.288+00	f
5222	24.15	2026-02-02 08:16:37.429+00	f
5226	24.4	2026-02-02 08:16:49.568+00	f
5230	24.15	2026-02-02 08:17:01.71+00	f
5234	24.15	2026-02-02 08:17:13.85+00	f
5238	24.4	2026-02-02 08:17:25.991+00	f
5242	24.4	2026-02-02 08:17:38.131+00	f
5248	24.65	2026-02-02 08:17:56.342+00	f
5250	24.4	2026-02-02 08:18:02.412+00	f
5252	24.65	2026-02-02 08:18:08.482+00	f
5254	24.4	2026-02-02 08:18:14.554+00	f
5256	24.15	2026-02-02 08:18:20.624+00	f
5258	24.4	2026-02-02 08:18:26.688+00	f
5260	24.4	2026-02-02 08:18:32.757+00	f
5261	24.4	2026-02-02 08:18:35.791+00	f
5263	24.4	2026-02-02 08:18:41.858+00	f
3675	23.975	2026-02-02 06:57:56.909+00	f
3679	23.975	2026-02-02 06:58:10.216+00	f
3683	23.975	2026-02-02 06:58:21.175+00	f
3687	24.0	2026-02-02 06:58:39.388+00	f
3691	23.975	2026-02-02 06:58:50.567+00	f
3696	24.0	2026-02-02 06:59:03.457+00	f
3700	24.0	2026-02-02 06:59:15.553+00	f
3704	24.0	2026-02-02 06:59:27.696+00	f
3708	24.0	2026-02-02 06:59:39.791+00	f
3712	24.0	2026-02-02 06:59:51.884+00	f
3716	24.0	2026-02-02 07:00:03.982+00	f
3720	24.0	2026-02-02 07:00:16.077+00	f
3724	24.0	2026-02-02 07:00:28.22+00	f
3728	24.0	2026-02-02 07:00:40.314+00	f
3732	24.0	2026-02-02 07:00:52.409+00	f
3736	23.75	2026-02-02 07:01:04.551+00	f
3739	24.0	2026-02-02 07:01:13.588+00	f
3742	24.0	2026-02-02 07:01:22.652+00	f
3743	24.25	2026-02-02 07:01:25.667+00	f
3748	24.0	2026-02-02 07:01:40.747+00	f
3751	24.0	2026-02-02 07:01:57.911+00	f
3754	24.0	2026-02-02 07:02:02.171+00	f
3763	24.0	2026-02-02 07:02:26.142+00	f
3768	24.0	2026-02-02 07:02:41.322+00	f
3774	24.0	2026-02-02 07:02:59.539+00	f
3787	24.0	2026-02-02 07:03:38.956+00	f
3790	24.0	2026-02-02 07:03:48.064+00	f
4641	24.55	2026-02-02 07:46:58.2+00	f
4645	24.575	2026-02-02 07:47:10.34+00	f
4649	24.575	2026-02-02 07:47:22.482+00	f
4653	24.55	2026-02-02 07:47:34.621+00	f
4657	24.575	2026-02-02 07:47:46.762+00	f
4661	24.575	2026-02-02 07:47:58.903+00	f
4665	24.575	2026-02-02 07:48:11.044+00	f
4669	24.575	2026-02-02 07:48:23.183+00	f
4673	24.575	2026-02-02 07:48:35.324+00	f
4677	24.575	2026-02-02 07:48:47.465+00	f
4681	24.575	2026-02-02 07:48:59.606+00	f
4685	24.575	2026-02-02 07:49:11.746+00	f
4689	24.575	2026-02-02 07:49:23.886+00	f
4693	24.575	2026-02-02 07:49:36.027+00	f
4697	24.575	2026-02-02 07:49:48.168+00	f
4701	24.575	2026-02-02 07:50:00.308+00	f
4705	24.575	2026-02-02 07:50:12.448+00	f
4709	24.575	2026-02-02 07:50:24.59+00	f
4713	24.575	2026-02-02 07:50:36.73+00	f
4717	24.575	2026-02-02 07:50:48.87+00	f
4721	24.575	2026-02-02 07:51:01.011+00	f
4725	24.575	2026-02-02 07:51:13.152+00	f
4729	24.575	2026-02-02 07:51:25.292+00	f
4733	24.575	2026-02-02 07:51:37.433+00	f
4737	24.575	2026-02-02 07:51:49.574+00	f
5114	24.15	2026-02-02 08:10:52.038+00	f
5117	24.15	2026-02-02 08:11:01.147+00	f
5120	24.15	2026-02-02 08:11:10.255+00	f
5123	24.15	2026-02-02 08:11:19.363+00	f
5126	24.15	2026-02-02 08:11:28.47+00	f
5129	24.4	2026-02-02 08:11:37.579+00	f
5132	24.15	2026-02-02 08:11:46.637+00	f
5136	24.15	2026-02-02 08:11:58.782+00	f
5137	24.15	2026-02-02 08:12:01.824+00	f
5140	24.4	2026-02-02 08:12:10.877+00	f
5144	24.15	2026-02-02 08:12:28.392+00	f
5148	24.4	2026-02-02 08:12:40.522+00	f
5152	24.15	2026-02-02 08:12:52.703+00	f
5156	24.15	2026-02-02 08:13:04.887+00	f
5160	24.15	2026-02-02 08:13:23.09+00	f
5164	24.4	2026-02-02 08:13:35.274+00	f
5168	24.4	2026-02-02 08:13:53.602+00	f
5172	24.15	2026-02-02 08:14:05.74+00	f
5175	24.125	2026-02-02 08:14:14.805+00	f
5179	24.125	2026-02-02 08:14:26.938+00	f
5183	24.15	2026-02-02 08:14:39.073+00	f
5187	24.15	2026-02-02 08:14:51.209+00	f
5191	24.15	2026-02-02 08:15:03.344+00	f
5195	24.15	2026-02-02 08:15:15.48+00	f
5199	24.15	2026-02-02 08:15:27.617+00	f
5203	24.4	2026-02-02 08:15:39.76+00	f
5207	24.15	2026-02-02 08:15:51.902+00	f
5211	24.4	2026-02-02 08:16:04.042+00	f
5215	24.15	2026-02-02 08:16:16.182+00	f
5219	24.4	2026-02-02 08:16:28.323+00	f
5223	24.15	2026-02-02 08:16:40.464+00	f
5227	24.15	2026-02-02 08:16:52.604+00	f
5231	24.4	2026-02-02 08:17:04.744+00	f
5235	24.4	2026-02-02 08:17:16.886+00	f
5239	24.15	2026-02-02 08:17:29.026+00	f
5243	24.4	2026-02-02 08:17:41.166+00	f
5249	24.15	2026-02-02 08:17:59.378+00	f
5251	24.4	2026-02-02 08:18:05.448+00	f
5253	24.4	2026-02-02 08:18:11.518+00	f
5255	24.15	2026-02-02 08:18:17.59+00	f
5257	24.15	2026-02-02 08:18:23.654+00	f
5259	24.4	2026-02-02 08:18:29.723+00	f
5262	24.15	2026-02-02 08:18:38.824+00	f
5264	24.65	2026-02-02 08:18:44.893+00	f
5265	24.15	2026-02-02 08:18:47.926+00	f
5266	24.15	2026-02-02 08:18:50.96+00	f
5267	24.4	2026-02-02 08:18:53.993+00	f
5268	24.15	2026-02-02 08:18:57.027+00	f
5269	24.4	2026-02-02 08:19:00.062+00	f
5270	24.65	2026-02-02 08:19:03.095+00	f
5271	24.15	2026-02-02 08:19:06.129+00	f
5272	24.15	2026-02-02 08:19:09.162+00	f
5273	24.4	2026-02-02 08:19:12.197+00	f
5274	24.4	2026-02-02 08:19:15.231+00	f
5275	24.375	2026-02-02 08:19:18.264+00	f
5276	24.375	2026-02-02 08:19:21.298+00	f
5277	24.125	2026-02-02 08:19:24.331+00	f
5278	24.125	2026-02-02 08:19:27.366+00	f
5279	24.375	2026-02-02 08:19:30.4+00	f
5280	24.375	2026-02-02 08:19:33.433+00	f
5281	24.375	2026-02-02 08:19:36.467+00	f
5282	24.4	2026-02-02 08:19:39.501+00	f
5283	24.4	2026-02-02 08:19:42.536+00	f
5284	24.15	2026-02-02 08:19:45.57+00	f
5285	24.4	2026-02-02 08:19:48.603+00	f
5286	24.15	2026-02-02 08:19:51.638+00	f
5287	24.125	2026-02-02 08:19:54.672+00	f
5288	24.125	2026-02-02 08:19:57.706+00	f
5289	24.375	2026-02-02 08:20:00.741+00	f
5290	24.125	2026-02-02 08:20:03.774+00	f
5291	24.125	2026-02-02 08:20:06.808+00	f
5292	24.125	2026-02-02 08:20:09.842+00	f
5293	24.125	2026-02-02 08:20:12.876+00	f
5294	24.125	2026-02-02 08:20:15.91+00	f
5295	24.375	2026-02-02 08:20:18.943+00	f
5296	24.375	2026-02-02 08:20:21.978+00	f
5297	24.375	2026-02-02 08:20:25.013+00	f
5298	24.125	2026-02-02 08:20:28.046+00	f
5299	24.125	2026-02-02 08:20:31.08+00	f
5300	24.375	2026-02-02 08:20:34.113+00	f
5301	24.375	2026-02-02 08:20:37.148+00	f
5302	24.125	2026-02-02 08:20:40.182+00	f
5303	24.125	2026-02-02 08:20:43.216+00	f
5304	24.375	2026-02-02 08:20:46.25+00	f
3676	23.975	2026-02-02 06:57:58.058+00	f
3680	23.975	2026-02-02 06:58:12.07+00	f
3684	23.975	2026-02-02 06:58:34.221+00	f
3688	23.75	2026-02-02 06:58:46.11+00	f
3692	23.975	2026-02-02 06:58:52.429+00	f
3693	23.975	2026-02-02 06:58:54.427+00	f
3697	24.0	2026-02-02 06:59:06.494+00	f
3701	24.0	2026-02-02 06:59:18.589+00	f
3705	24.0	2026-02-02 06:59:30.731+00	f
3709	24.0	2026-02-02 06:59:42.827+00	f
3713	24.0	2026-02-02 06:59:54.923+00	f
3717	24.0	2026-02-02 07:00:07.017+00	f
3721	24.0	2026-02-02 07:00:19.113+00	f
3725	24.0	2026-02-02 07:00:31.206+00	f
3729	24.0	2026-02-02 07:00:43.35+00	f
3733	24.0	2026-02-02 07:00:55.445+00	f
3737	24.0	2026-02-02 07:01:07.594+00	f
3740	24.0	2026-02-02 07:01:16.624+00	f
3745	24.0	2026-02-02 07:01:31.71+00	f
3749	24.0	2026-02-02 07:01:43.785+00	f
3752	24.0	2026-02-02 07:01:57.986+00	f
3755	24.0	2026-02-02 07:02:02.248+00	f
3758	24.0	2026-02-02 07:02:11.011+00	f
3761	24.0	2026-02-02 07:02:20.068+00	f
3766	24.0	2026-02-02 07:02:35.249+00	f
3769	24.0	2026-02-02 07:02:44.358+00	f
3772	24.0	2026-02-02 07:02:53.466+00	f
3775	24.0	2026-02-02 07:03:02.575+00	f
3778	24.0	2026-02-02 07:03:11.683+00	f
3781	24.0	2026-02-02 07:03:20.791+00	f
3784	24.0	2026-02-02 07:03:29.898+00	f
3791	24.0	2026-02-02 07:03:51.1+00	f
3792	24.0	2026-02-02 07:03:54.137+00	f
3793	24.0	2026-02-02 07:03:57.172+00	f
3794	24.0	2026-02-02 07:04:00.209+00	f
3795	24.0	2026-02-02 07:04:03.246+00	f
3796	24.0	2026-02-02 07:04:06.281+00	f
3797	24.0	2026-02-02 07:04:09.316+00	f
3798	24.0	2026-02-02 07:04:12.359+00	f
3799	24.0	2026-02-02 07:04:15.555+00	f
3800	24.025	2026-02-02 07:04:18.4+00	f
3801	24.0	2026-02-02 07:04:21.437+00	f
3802	24.0	2026-02-02 07:04:24.433+00	f
3803	24.0	2026-02-02 07:04:31.005+00	f
3804	24.0	2026-02-02 07:04:36.743+00	f
3805	24.0	2026-02-02 07:04:40.709+00	f
3806	24.0	2026-02-02 07:04:40.795+00	f
3807	24.0	2026-02-02 07:04:40.939+00	f
3808	24.0	2026-02-02 07:04:45.363+00	f
3809	24.0	2026-02-02 07:04:45.692+00	f
3810	24.0	2026-02-02 07:04:48.64+00	f
3811	24.0	2026-02-02 07:04:51.675+00	f
3812	24.0	2026-02-02 07:04:54.71+00	f
3813	24.0	2026-02-02 07:04:57.746+00	f
3814	24.025	2026-02-02 07:05:00.78+00	f
3815	24.025	2026-02-02 07:05:07.499+00	f
3816	24.025	2026-02-02 07:05:10.841+00	f
3817	24.025	2026-02-02 07:05:13.518+00	f
3818	24.025	2026-02-02 07:05:13.632+00	f
3819	24.025	2026-02-02 07:05:19.011+00	f
3820	24.0	2026-02-02 07:05:21.069+00	f
3821	24.0	2026-02-02 07:05:23.151+00	f
3822	24.0	2026-02-02 07:05:25.017+00	f
3823	24.0	2026-02-02 07:05:28.053+00	f
3824	24.0	2026-02-02 07:05:31.088+00	f
3825	24.0	2026-02-02 07:05:34.124+00	f
3826	24.0	2026-02-02 07:05:37.16+00	f
3827	24.0	2026-02-02 07:05:40.195+00	f
3828	24.0	2026-02-02 07:05:43.182+00	f
3829	24.025	2026-02-02 07:05:46.218+00	f
3830	24.025	2026-02-02 07:05:49.254+00	f
3831	24.025	2026-02-02 07:05:52.29+00	f
3832	24.025	2026-02-02 07:05:55.326+00	f
3833	24.025	2026-02-02 07:05:58.362+00	f
3834	24.025	2026-02-02 07:06:01.399+00	f
3835	24.0	2026-02-02 07:06:04.435+00	f
3836	24.0	2026-02-02 07:06:07.472+00	f
3837	24.0	2026-02-02 07:06:10.508+00	f
3838	24.0	2026-02-02 07:06:13.544+00	f
3839	24.0	2026-02-02 07:06:16.579+00	f
3840	24.0	2026-02-02 07:06:20.561+00	f
3841	24.0	2026-02-02 07:06:22.601+00	f
3842	24.0	2026-02-02 07:06:25.635+00	f
3843	24.0	2026-02-02 07:06:28.67+00	f
3844	24.0	2026-02-02 07:06:31.706+00	f
3845	24.0	2026-02-02 07:06:34.692+00	f
3846	24.0	2026-02-02 07:06:37.73+00	f
3847	24.0	2026-02-02 07:06:40.718+00	f
3848	24.0	2026-02-02 07:06:43.753+00	f
3849	24.0	2026-02-02 07:06:46.787+00	f
3850	24.0	2026-02-02 07:06:49.822+00	f
3851	24.0	2026-02-02 07:06:52.859+00	f
3852	24.0	2026-02-02 07:06:55.893+00	f
3853	24.025	2026-02-02 07:06:58.928+00	f
3854	24.025	2026-02-02 07:07:01.962+00	f
3855	24.025	2026-02-02 07:07:04.998+00	f
3856	24.0	2026-02-02 07:07:18.045+00	f
3857	24.025	2026-02-02 07:07:18.136+00	f
3858	24.0	2026-02-02 07:07:20.222+00	f
3859	24.025	2026-02-02 07:07:20.313+00	f
3860	24.025	2026-02-02 07:07:23.162+00	f
3861	24.025	2026-02-02 07:07:26.198+00	f
3862	24.025	2026-02-02 07:07:29.234+00	f
3863	24.025	2026-02-02 07:07:32.56+00	f
3864	24.025	2026-02-02 07:07:37.365+00	f
3865	24.025	2026-02-02 07:07:40.404+00	f
3866	24.025	2026-02-02 07:07:41.374+00	f
3867	24.025	2026-02-02 07:07:48.317+00	f
3868	24.025	2026-02-02 07:07:48.391+00	f
3869	24.025	2026-02-02 07:07:50.479+00	f
3870	24.025	2026-02-02 07:07:53.515+00	f
3871	24.025	2026-02-02 07:07:56.551+00	f
3872	23.775	2026-02-02 07:07:59.586+00	f
3873	24.025	2026-02-02 07:08:02.621+00	f
3874	24.025	2026-02-02 07:08:05.655+00	f
3875	24.025	2026-02-02 07:08:08.69+00	f
3876	24.025	2026-02-02 07:08:11.725+00	f
3877	24.025	2026-02-02 07:08:14.761+00	f
3878	24.025	2026-02-02 07:08:17.796+00	f
3879	23.775	2026-02-02 07:08:20.83+00	f
3880	23.8	2026-02-02 07:08:23.865+00	f
3881	24.05	2026-02-02 07:08:26.9+00	f
3882	23.8	2026-02-02 07:08:29.934+00	f
3883	23.8	2026-02-02 07:08:32.97+00	f
3884	24.05	2026-02-02 07:08:36.005+00	f
3885	23.8	2026-02-02 07:08:39.041+00	f
3886	23.8	2026-02-02 07:08:42.076+00	f
3887	23.8	2026-02-02 07:08:45.125+00	f
3888	23.8	2026-02-02 07:08:48.148+00	f
3889	23.8	2026-02-02 07:08:51.134+00	f
3890	23.8	2026-02-02 07:08:54.17+00	f
3891	24.05	2026-02-02 07:08:57.205+00	f
3892	23.8	2026-02-02 07:09:00.239+00	f
3893	23.8	2026-02-02 07:09:03.275+00	f
3894	23.8	2026-02-02 07:09:09.025+00	f
3895	23.8	2026-02-02 07:09:09.297+00	f
3896	23.8	2026-02-02 07:09:12.332+00	f
3899	23.825	2026-02-02 07:09:21.437+00	f
3902	23.825	2026-02-02 07:09:30.542+00	f
3905	23.825	2026-02-02 07:09:39.647+00	f
3908	23.825	2026-02-02 07:09:48.752+00	f
3911	23.825	2026-02-02 07:09:57.857+00	f
3920	23.85	2026-02-02 07:10:29.722+00	f
3923	23.6	2026-02-02 07:10:37.313+00	f
3933	23.85	2026-02-02 07:11:07.615+00	f
3936	23.6	2026-02-02 07:11:16.719+00	f
3942	23.6	2026-02-02 07:11:38.725+00	f
3943	23.85	2026-02-02 07:11:39.183+00	f
3949	23.6	2026-02-02 07:11:56.13+00	f
3952	23.85	2026-02-02 07:12:05.233+00	f
3954	23.6	2026-02-02 07:12:21.317+00	f
3957	23.85	2026-02-02 07:12:31.953+00	f
3961	23.85	2026-02-02 07:12:36.249+00	f
3964	23.6	2026-02-02 07:12:46.431+00	f
3967	23.625	2026-02-02 07:12:53.71+00	f
3970	23.85	2026-02-02 07:13:02.817+00	f
3973	23.6	2026-02-02 07:13:11.877+00	f
3976	23.625	2026-02-02 07:13:20.984+00	f
3979	23.875	2026-02-02 07:13:30.044+00	f
3982	23.625	2026-02-02 07:13:39.152+00	f
3985	23.625	2026-02-02 07:13:48.212+00	f
3995	24.125	2026-02-02 07:14:18.523+00	f
3999	23.625	2026-02-02 07:14:30.619+00	f
4003	23.875	2026-02-02 07:14:42.764+00	f
4007	23.625	2026-02-02 07:14:54.858+00	f
4011	23.65	2026-02-02 07:15:06.955+00	f
4015	23.65	2026-02-02 07:15:19.098+00	f
4019	23.875	2026-02-02 07:15:31.245+00	f
4023	23.9	2026-02-02 07:15:43.294+00	f
4027	23.65	2026-02-02 07:15:57.304+00	f
4031	23.65	2026-02-02 07:16:07.534+00	f
4035	23.9	2026-02-02 07:16:19.63+00	f
4039	23.65	2026-02-02 07:16:31.773+00	f
4043	23.9	2026-02-02 07:16:43.92+00	f
4047	23.9	2026-02-02 07:16:56.019+00	f
4051	23.65	2026-02-02 07:17:08.114+00	f
4054	23.925	2026-02-02 07:17:20.068+00	f
4057	24.175	2026-02-02 07:17:26.281+00	f
4060	23.925	2026-02-02 07:17:35.341+00	f
4063	23.925	2026-02-02 07:17:44.449+00	f
4066	23.925	2026-02-02 07:17:53.558+00	f
4069	23.925	2026-02-02 07:18:02.668+00	f
4072	23.925	2026-02-02 07:18:11.731+00	f
4075	24.175	2026-02-02 07:18:20.789+00	f
4078	23.675	2026-02-02 07:18:29.898+00	f
4088	23.925	2026-02-02 07:19:00.096+00	f
4091	24.175	2026-02-02 07:19:09.114+00	f
4097	24.175	2026-02-02 07:19:27.184+00	f
4101	24.175	2026-02-02 07:19:39.328+00	f
4104	24.175	2026-02-02 07:19:48.388+00	f
4107	24.175	2026-02-02 07:19:57.495+00	f
4109	24.175	2026-02-02 07:20:03.52+00	f
4113	23.925	2026-02-02 07:20:15.663+00	f
4116	24.175	2026-02-02 07:20:24.723+00	f
4119	24.175	2026-02-02 07:20:33.831+00	f
4122	23.925	2026-02-02 07:20:42.891+00	f
4125	24.175	2026-02-02 07:20:51.998+00	f
4128	23.925	2026-02-02 07:21:01.058+00	f
4131	24.175	2026-02-02 07:21:13.672+00	f
4137	24.175	2026-02-02 07:21:28.334+00	f
4147	24.175	2026-02-02 07:21:58.597+00	f
4150	24.175	2026-02-02 07:22:07.705+00	f
4153	24.175	2026-02-02 07:22:16.814+00	f
4156	24.175	2026-02-02 07:22:25.924+00	f
4159	24.2	2026-02-02 07:22:34.984+00	f
4162	24.2	2026-02-02 07:22:44.091+00	f
4165	24.2	2026-02-02 07:22:53.152+00	f
4178	24.2	2026-02-02 07:23:32.522+00	f
4180	24.2	2026-02-02 07:23:38.593+00	f
4184	24.2	2026-02-02 07:23:50.69+00	f
4187	24.2	2026-02-02 07:23:59.798+00	f
4190	24.2	2026-02-02 07:24:08.857+00	f
4193	24.2	2026-02-02 07:24:17.964+00	f
4196	24.2	2026-02-02 07:24:27.024+00	f
4199	24.2	2026-02-02 07:24:36.983+00	f
4203	24.225	2026-02-02 07:24:48.227+00	f
4207	24.475	2026-02-02 07:25:00.324+00	f
4211	24.225	2026-02-02 07:25:12.467+00	f
4218	24.225	2026-02-02 07:25:33.623+00	f
4221	24.225	2026-02-02 07:25:42.731+00	f
4224	24.225	2026-02-02 07:25:51.79+00	f
4642	24.55	2026-02-02 07:47:01.235+00	f
4646	24.575	2026-02-02 07:47:13.376+00	f
4650	24.55	2026-02-02 07:47:25.517+00	f
4654	24.55	2026-02-02 07:47:37.657+00	f
4658	24.575	2026-02-02 07:47:49.797+00	f
4662	24.575	2026-02-02 07:48:01.938+00	f
4666	24.575	2026-02-02 07:48:14.079+00	f
4670	24.575	2026-02-02 07:48:26.219+00	f
4674	24.575	2026-02-02 07:48:38.359+00	f
4678	24.575	2026-02-02 07:48:50.501+00	f
4682	24.575	2026-02-02 07:49:02.641+00	f
4686	24.575	2026-02-02 07:49:14.781+00	f
4690	24.575	2026-02-02 07:49:28.17+00	f
4694	24.575	2026-02-02 07:49:39.063+00	f
4698	24.575	2026-02-02 07:49:51.204+00	f
4702	24.575	2026-02-02 07:50:03.344+00	f
4706	24.575	2026-02-02 07:50:15.484+00	f
4710	24.575	2026-02-02 07:50:27.625+00	f
4714	24.575	2026-02-02 07:50:39.766+00	f
4718	24.575	2026-02-02 07:50:51.906+00	f
4722	24.575	2026-02-02 07:51:04.046+00	f
4726	24.575	2026-02-02 07:51:16.188+00	f
4730	24.575	2026-02-02 07:51:28.328+00	f
4734	24.575	2026-02-02 07:51:40.468+00	f
4738	24.575	2026-02-02 07:51:52.609+00	f
5119	24.15	2026-02-02 08:11:07.218+00	f
5122	24.4	2026-02-02 08:11:16.327+00	f
5125	24.15	2026-02-02 08:11:25.434+00	f
5128	24.15	2026-02-02 08:11:34.543+00	f
5135	24.15	2026-02-02 08:11:55.746+00	f
5138	24.15	2026-02-02 08:12:04.835+00	f
5142	24.15	2026-02-02 08:12:16.949+00	f
5146	24.15	2026-02-02 08:12:34.457+00	f
5150	24.65	2026-02-02 08:12:46.61+00	f
5154	24.15	2026-02-02 08:12:58.795+00	f
5158	24.15	2026-02-02 08:13:10.977+00	f
5162	24.15	2026-02-02 08:13:29.179+00	f
5166	24.15	2026-02-02 08:13:41.369+00	f
5170	24.15	2026-02-02 08:13:59.67+00	f
5173	24.15	2026-02-02 08:14:08.786+00	f
5177	24.625	2026-02-02 08:14:20.869+00	f
5181	24.15	2026-02-02 08:14:33.005+00	f
5185	24.15	2026-02-02 08:14:45.14+00	f
5189	24.15	2026-02-02 08:14:57.276+00	f
5193	24.15	2026-02-02 08:15:09.412+00	f
5197	24.4	2026-02-02 08:15:21.549+00	f
5201	24.4	2026-02-02 08:15:33.69+00	f
5205	24.4	2026-02-02 08:15:45.831+00	f
5209	24.4	2026-02-02 08:15:57.972+00	f
5213	24.15	2026-02-02 08:16:10.112+00	f
5217	24.15	2026-02-02 08:16:22.253+00	f
3897	23.8	2026-02-02 07:09:15.367+00	f
3903	23.825	2026-02-02 07:09:33.577+00	f
3906	23.825	2026-02-02 07:09:42.682+00	f
3909	23.825	2026-02-02 07:09:51.786+00	f
3912	23.825	2026-02-02 07:10:01.358+00	f
3915	23.825	2026-02-02 07:10:09.997+00	f
3917	23.85	2026-02-02 07:10:25.741+00	f
3921	23.6	2026-02-02 07:10:31.243+00	f
3924	23.6	2026-02-02 07:10:40.349+00	f
3927	23.825	2026-02-02 07:10:49.404+00	f
3930	23.6	2026-02-02 07:10:58.509+00	f
3935	23.85	2026-02-02 07:11:13.684+00	f
3938	23.85	2026-02-02 07:11:22.951+00	f
3945	23.6	2026-02-02 07:11:43.989+00	f
3947	23.85	2026-02-02 07:11:50.058+00	f
3950	23.85	2026-02-02 07:11:59.164+00	f
3953	23.6	2026-02-02 07:12:08.269+00	f
3959	23.6	2026-02-02 07:12:33.988+00	f
3962	23.6	2026-02-02 07:12:38.579+00	f
3978	23.625	2026-02-02 07:13:27.056+00	f
3981	23.875	2026-02-02 07:13:36.116+00	f
3984	23.625	2026-02-02 07:13:45.224+00	f
3987	23.625	2026-02-02 07:13:54.284+00	f
3990	23.625	2026-02-02 07:14:03.392+00	f
3993	23.625	2026-02-02 07:14:12.451+00	f
3997	23.625	2026-02-02 07:14:24.596+00	f
4001	23.625	2026-02-02 07:14:36.691+00	f
4005	23.625	2026-02-02 07:14:48.787+00	f
4009	23.625	2026-02-02 07:15:00.931+00	f
4013	23.65	2026-02-02 07:15:13.026+00	f
4017	23.625	2026-02-02 07:15:25.451+00	f
4021	23.65	2026-02-02 07:15:37.269+00	f
4025	23.65	2026-02-02 07:15:49.366+00	f
4029	23.65	2026-02-02 07:16:01.462+00	f
4033	23.65	2026-02-02 07:16:13.721+00	f
4037	23.65	2026-02-02 07:16:25.702+00	f
4041	23.65	2026-02-02 07:16:37.846+00	f
4045	23.9	2026-02-02 07:16:49.993+00	f
4049	24.15	2026-02-02 07:17:02.042+00	f
4052	23.9	2026-02-02 07:17:11.149+00	f
4061	23.925	2026-02-02 07:17:38.378+00	f
4068	23.925	2026-02-02 07:17:59.631+00	f
4074	23.925	2026-02-02 07:18:17.754+00	f
4076	24.175	2026-02-02 07:18:23.825+00	f
4079	23.925	2026-02-02 07:18:32.885+00	f
4082	23.925	2026-02-02 07:18:41.995+00	f
4085	24.175	2026-02-02 07:18:51.032+00	f
4092	23.925	2026-02-02 07:19:12.127+00	f
4095	24.175	2026-02-02 07:19:21.159+00	f
4098	24.175	2026-02-02 07:19:31.994+00	f
4108	24.175	2026-02-02 07:20:00.532+00	f
4110	23.925	2026-02-02 07:20:11.982+00	f
4114	24.175	2026-02-02 07:20:18.699+00	f
4117	23.925	2026-02-02 07:20:27.759+00	f
4120	24.175	2026-02-02 07:20:36.866+00	f
4123	24.175	2026-02-02 07:20:45.927+00	f
4126	24.175	2026-02-02 07:20:55.034+00	f
4129	24.175	2026-02-02 07:21:04.095+00	f
4132	24.175	2026-02-02 07:21:15.66+00	f
4135	24.175	2026-02-02 07:21:22.262+00	f
4138	24.175	2026-02-02 07:21:32.26+00	f
4141	24.175	2026-02-02 07:21:40.429+00	f
4144	24.175	2026-02-02 07:21:49.537+00	f
4151	24.175	2026-02-02 07:22:10.74+00	f
4154	24.175	2026-02-02 07:22:19.85+00	f
4157	24.2	2026-02-02 07:22:28.96+00	f
4160	24.2	2026-02-02 07:22:38.02+00	f
4163	24.175	2026-02-02 07:22:47.128+00	f
4166	24.2	2026-02-02 07:22:56.188+00	f
4169	24.2	2026-02-02 07:23:05.296+00	f
4172	24.2	2026-02-02 07:23:14.355+00	f
4175	24.2	2026-02-02 07:23:23.462+00	f
4181	24.2	2026-02-02 07:23:43.649+00	f
4185	24.2	2026-02-02 07:23:54.094+00	f
4188	24.2	2026-02-02 07:24:02.785+00	f
4191	24.2	2026-02-02 07:24:11.893+00	f
4194	24.2	2026-02-02 07:24:21.473+00	f
4197	24.2	2026-02-02 07:24:30.54+00	f
4200	24.2	2026-02-02 07:24:42.054+00	f
4204	24.225	2026-02-02 07:24:51.263+00	f
4208	24.225	2026-02-02 07:25:03.361+00	f
4212	24.225	2026-02-02 07:25:15.504+00	f
4215	24.225	2026-02-02 07:25:24.563+00	f
4739	24.575	2026-02-02 07:51:55.644+00	f
4743	24.575	2026-02-02 07:52:07.784+00	f
4747	24.575	2026-02-02 07:52:19.926+00	f
4751	24.575	2026-02-02 07:52:32.066+00	f
4755	24.575	2026-02-02 07:52:44.206+00	f
4759	24.575	2026-02-02 07:52:56.346+00	f
4763	24.575	2026-02-02 07:53:08.488+00	f
4767	24.575	2026-02-02 07:53:20.628+00	f
4771	24.575	2026-02-02 07:53:32.768+00	f
4775	24.575	2026-02-02 07:53:44.909+00	f
4779	24.575	2026-02-02 07:53:57.05+00	f
4783	24.575	2026-02-02 07:54:09.19+00	f
4787	24.575	2026-02-02 07:54:21.331+00	f
4791	24.575	2026-02-02 07:54:33.471+00	f
4795	24.575	2026-02-02 07:54:45.613+00	f
4799	24.575	2026-02-02 07:54:57.753+00	f
4803	24.575	2026-02-02 07:55:09.893+00	f
4807	24.575	2026-02-02 07:55:22.033+00	f
4811	24.575	2026-02-02 07:55:34.175+00	f
4815	24.575	2026-02-02 07:55:46.315+00	f
4819	24.575	2026-02-02 07:55:58.454+00	f
4823	24.575	2026-02-02 07:56:10.596+00	f
4827	24.575	2026-02-02 07:56:22.737+00	f
4831	24.575	2026-02-02 07:56:34.877+00	f
4835	24.575	2026-02-02 07:56:47.017+00	f
4839	24.575	2026-02-02 07:56:59.158+00	f
4843	24.575	2026-02-02 07:57:11.3+00	f
4847	24.575	2026-02-02 07:57:23.44+00	f
4851	24.575	2026-02-02 07:57:35.579+00	f
4855	24.55	2026-02-02 07:57:47.72+00	f
4859	24.575	2026-02-02 07:57:59.892+00	f
4863	24.575	2026-02-02 07:58:12.002+00	f
4867	24.575	2026-02-02 07:58:24.141+00	f
4871	24.575	2026-02-02 07:58:36.283+00	f
4875	24.575	2026-02-02 07:58:48.423+00	f
4879	24.575	2026-02-02 07:59:00.564+00	f
4883	24.55	2026-02-02 07:59:12.704+00	f
4887	24.55	2026-02-02 07:59:24.845+00	f
4891	24.575	2026-02-02 07:59:36.986+00	f
4895	24.575	2026-02-02 07:59:49.127+00	f
4899	24.55	2026-02-02 08:00:01.266+00	f
4903	24.575	2026-02-02 08:00:13.407+00	f
4907	24.575	2026-02-02 08:00:25.548+00	f
4911	24.55	2026-02-02 08:00:37.689+00	f
4915	24.55	2026-02-02 08:00:49.828+00	f
4919	24.55	2026-02-02 08:01:01.97+00	f
4923	24.55	2026-02-02 08:01:14.11+00	f
4927	24.55	2026-02-02 08:01:26.251+00	f
4931	24.55	2026-02-02 08:01:38.391+00	f
4934	24.55	2026-02-02 08:01:47.504+00	f
4937	24.55	2026-02-02 08:01:56.542+00	f
4941	24.55	2026-02-02 08:02:08.651+00	f
4945	24.55	2026-02-02 08:02:20.792+00	f
3898	23.8	2026-02-02 07:09:18.402+00	f
3901	23.825	2026-02-02 07:09:28.262+00	f
3904	23.825	2026-02-02 07:09:36.611+00	f
3907	23.825	2026-02-02 07:09:45.716+00	f
3914	23.575	2026-02-02 07:10:06.963+00	f
3916	23.85	2026-02-02 07:10:25.605+00	f
3919	23.85	2026-02-02 07:10:29.635+00	f
3926	23.575	2026-02-02 07:10:47.406+00	f
3929	23.6	2026-02-02 07:10:55.473+00	f
3932	23.85	2026-02-02 07:11:04.579+00	f
3939	23.85	2026-02-02 07:11:25.824+00	f
3941	23.6	2026-02-02 07:11:37.667+00	f
3946	23.85	2026-02-02 07:11:47.024+00	f
3948	23.6	2026-02-02 07:11:53.094+00	f
3951	23.6	2026-02-02 07:12:02.199+00	f
3956	23.6	2026-02-02 07:12:21.838+00	f
3960	23.6	2026-02-02 07:12:34.075+00	f
3963	23.6	2026-02-02 07:12:41.615+00	f
3966	23.625	2026-02-02 07:12:50.674+00	f
3969	23.6	2026-02-02 07:12:59.782+00	f
3972	23.6	2026-02-02 07:13:08.841+00	f
3975	23.85	2026-02-02 07:13:17.948+00	f
3988	23.625	2026-02-02 07:13:57.319+00	f
3991	23.625	2026-02-02 07:14:06.379+00	f
3994	23.875	2026-02-02 07:14:15.487+00	f
3998	23.625	2026-02-02 07:14:27.583+00	f
4002	23.625	2026-02-02 07:14:39.726+00	f
4006	23.625	2026-02-02 07:14:51.823+00	f
4010	23.65	2026-02-02 07:15:03.918+00	f
4014	23.65	2026-02-02 07:15:16.062+00	f
4018	23.9	2026-02-02 07:15:28.209+00	f
4022	23.9	2026-02-02 07:15:40.308+00	f
4026	23.65	2026-02-02 07:15:52.402+00	f
4030	24.15	2026-02-02 07:16:04.498+00	f
4034	23.9	2026-02-02 07:16:16.643+00	f
4038	23.9	2026-02-02 07:16:28.737+00	f
4042	23.9	2026-02-02 07:16:41.867+00	f
4046	23.65	2026-02-02 07:16:52.981+00	f
4050	23.9	2026-02-02 07:17:05.078+00	f
4053	24.15	2026-02-02 07:17:14.187+00	f
4056	23.675	2026-02-02 07:17:23.246+00	f
4059	23.925	2026-02-02 07:17:32.354+00	f
4062	23.925	2026-02-02 07:17:41.413+00	f
4065	23.925	2026-02-02 07:17:50.521+00	f
4071	24.175	2026-02-02 07:18:08.692+00	f
4077	24.175	2026-02-02 07:18:26.861+00	f
4080	24.175	2026-02-02 07:18:35.921+00	f
4083	23.925	2026-02-02 07:18:44.981+00	f
4084	24.175	2026-02-02 07:18:48.026+00	f
4087	23.925	2026-02-02 07:18:57.057+00	f
4090	23.925	2026-02-02 07:19:06.121+00	f
4093	23.925	2026-02-02 07:19:15.134+00	f
4096	24.175	2026-02-02 07:19:24.197+00	f
4099	23.925	2026-02-02 07:19:33.256+00	f
4102	23.675	2026-02-02 07:19:42.364+00	f
4105	24.175	2026-02-02 07:19:51.424+00	f
4111	24.175	2026-02-02 07:20:14.253+00	f
4118	24.175	2026-02-02 07:20:30.795+00	f
4121	24.175	2026-02-02 07:20:39.903+00	f
4124	24.175	2026-02-02 07:20:48.963+00	f
4127	23.925	2026-02-02 07:20:58.071+00	f
4133	24.175	2026-02-02 07:21:16.237+00	f
4136	24.175	2026-02-02 07:21:25.298+00	f
4139	24.175	2026-02-02 07:21:34.405+00	f
4142	24.175	2026-02-02 07:21:43.466+00	f
4145	24.175	2026-02-02 07:21:52.573+00	f
4148	24.175	2026-02-02 07:22:01.633+00	f
4164	24.2	2026-02-02 07:22:50.116+00	f
4167	24.2	2026-02-02 07:22:59.223+00	f
4170	24.2	2026-02-02 07:23:10.358+00	f
4173	24.2	2026-02-02 07:23:17.391+00	f
4176	24.2	2026-02-02 07:23:26.499+00	f
4179	24.2	2026-02-02 07:23:35.558+00	f
4182	24.2	2026-02-02 07:23:44.618+00	f
4192	24.2	2026-02-02 07:24:14.929+00	f
4201	24.2	2026-02-02 07:24:42.331+00	f
4205	24.225	2026-02-02 07:24:54.3+00	f
4209	24.225	2026-02-02 07:25:06.396+00	f
4213	24.225	2026-02-02 07:25:18.492+00	f
4216	24.225	2026-02-02 07:25:27.598+00	f
4219	24.225	2026-02-02 07:25:36.659+00	f
4222	24.225	2026-02-02 07:25:45.766+00	f
4740	24.575	2026-02-02 07:51:58.679+00	f
4744	24.575	2026-02-02 07:52:10.82+00	f
4748	24.575	2026-02-02 07:52:22.96+00	f
4752	24.575	2026-02-02 07:52:35.101+00	f
4756	24.575	2026-02-02 07:52:50.671+00	f
4760	24.575	2026-02-02 07:52:59.382+00	f
4764	24.575	2026-02-02 07:53:11.522+00	f
4768	24.575	2026-02-02 07:53:23.664+00	f
4772	24.575	2026-02-02 07:53:35.804+00	f
4776	24.575	2026-02-02 07:53:47.944+00	f
4780	24.575	2026-02-02 07:54:00.085+00	f
4784	24.575	2026-02-02 07:54:12.226+00	f
4788	24.575	2026-02-02 07:54:24.366+00	f
4792	24.575	2026-02-02 07:54:36.507+00	f
4796	24.575	2026-02-02 07:54:48.647+00	f
4800	24.575	2026-02-02 07:55:00.788+00	f
4804	24.575	2026-02-02 07:55:12.929+00	f
4808	24.575	2026-02-02 07:55:25.069+00	f
4812	24.575	2026-02-02 07:55:37.209+00	f
4816	24.575	2026-02-02 07:55:49.351+00	f
4820	24.575	2026-02-02 07:56:01.491+00	f
4824	24.575	2026-02-02 07:56:14.67+00	f
4828	24.575	2026-02-02 07:56:25.772+00	f
4832	24.575	2026-02-02 07:56:37.913+00	f
4836	24.575	2026-02-02 07:56:50.053+00	f
4840	24.575	2026-02-02 07:57:02.194+00	f
4844	24.575	2026-02-02 07:57:14.334+00	f
4848	24.575	2026-02-02 07:57:26.475+00	f
4852	24.575	2026-02-02 07:57:38.616+00	f
4856	24.575	2026-02-02 07:57:50.756+00	f
4860	24.575	2026-02-02 07:58:02.896+00	f
4864	24.575	2026-02-02 07:58:15.038+00	f
4868	24.575	2026-02-02 07:58:27.178+00	f
4872	24.575	2026-02-02 07:58:39.318+00	f
4876	24.575	2026-02-02 07:58:51.459+00	f
4880	24.575	2026-02-02 07:59:03.6+00	f
4884	24.575	2026-02-02 07:59:15.74+00	f
4888	24.55	2026-02-02 07:59:27.88+00	f
4892	24.575	2026-02-02 07:59:40.021+00	f
4896	24.575	2026-02-02 07:59:52.161+00	f
4900	24.55	2026-02-02 08:00:04.303+00	f
4904	24.575	2026-02-02 08:00:16.442+00	f
4908	24.55	2026-02-02 08:00:28.583+00	f
4912	24.55	2026-02-02 08:00:40.724+00	f
4916	24.55	2026-02-02 08:00:52.865+00	f
4920	24.55	2026-02-02 08:01:05.004+00	f
4924	24.55	2026-02-02 08:01:17.146+00	f
4928	24.55	2026-02-02 08:01:29.286+00	f
4932	24.55	2026-02-02 08:01:41.427+00	f
4935	24.55	2026-02-02 08:01:50.518+00	f
4938	24.55	2026-02-02 08:01:59.547+00	f
4942	24.55	2026-02-02 08:02:11.686+00	f
4946	24.55	2026-02-02 08:02:23.826+00	f
4950	24.55	2026-02-02 08:02:35.967+00	f
3900	23.825	2026-02-02 07:09:24.471+00	f
3910	23.825	2026-02-02 07:09:54.821+00	f
3913	23.825	2026-02-02 07:10:03.926+00	f
3918	23.85	2026-02-02 07:10:27.757+00	f
3922	23.85	2026-02-02 07:10:35.421+00	f
3925	23.575	2026-02-02 07:10:45.339+00	f
3928	23.575	2026-02-02 07:10:52.439+00	f
3931	23.6	2026-02-02 07:11:01.545+00	f
3934	23.6	2026-02-02 07:11:10.649+00	f
3937	23.6	2026-02-02 07:11:19.853+00	f
3940	23.6	2026-02-02 07:11:28.86+00	f
3944	23.85	2026-02-02 07:11:40.954+00	f
3955	23.6	2026-02-02 07:12:21.758+00	f
3958	23.6	2026-02-02 07:12:33.914+00	f
3965	23.85	2026-02-02 07:12:47.687+00	f
3968	23.85	2026-02-02 07:12:56.746+00	f
3971	23.6	2026-02-02 07:13:05.854+00	f
3974	23.85	2026-02-02 07:13:14.913+00	f
3977	23.625	2026-02-02 07:13:24.02+00	f
3980	23.625	2026-02-02 07:13:33.08+00	f
3983	23.625	2026-02-02 07:13:42.188+00	f
3986	23.625	2026-02-02 07:13:51.248+00	f
3989	23.625	2026-02-02 07:14:00.355+00	f
3992	23.875	2026-02-02 07:14:09.416+00	f
3996	23.875	2026-02-02 07:14:21.558+00	f
4000	23.625	2026-02-02 07:14:33.655+00	f
4004	23.625	2026-02-02 07:14:45.751+00	f
4008	23.875	2026-02-02 07:14:57.894+00	f
4012	23.65	2026-02-02 07:15:09.99+00	f
4016	23.65	2026-02-02 07:15:22.135+00	f
4020	23.875	2026-02-02 07:15:34.281+00	f
4024	23.65	2026-02-02 07:15:46.331+00	f
4028	23.9	2026-02-02 07:15:58.475+00	f
4032	23.65	2026-02-02 07:16:10.57+00	f
4036	23.9	2026-02-02 07:16:22.666+00	f
4040	23.9	2026-02-02 07:16:34.81+00	f
4044	23.65	2026-02-02 07:16:46.956+00	f
4048	24.15	2026-02-02 07:16:59.006+00	f
4055	23.925	2026-02-02 07:17:20.21+00	f
4058	23.925	2026-02-02 07:17:29.317+00	f
4064	24.175	2026-02-02 07:17:47.484+00	f
4067	24.175	2026-02-02 07:17:56.594+00	f
4070	23.925	2026-02-02 07:18:05.704+00	f
4073	24.175	2026-02-02 07:18:14.717+00	f
4081	23.925	2026-02-02 07:18:38.959+00	f
4086	24.175	2026-02-02 07:18:54.704+00	f
4089	24.175	2026-02-02 07:19:03.084+00	f
4094	24.175	2026-02-02 07:19:18.171+00	f
4100	24.175	2026-02-02 07:19:36.292+00	f
4103	24.175	2026-02-02 07:19:45.352+00	f
4106	24.175	2026-02-02 07:19:54.46+00	f
4112	23.925	2026-02-02 07:20:14.394+00	f
4115	23.925	2026-02-02 07:20:21.735+00	f
4130	24.175	2026-02-02 07:21:07.13+00	f
4134	24.175	2026-02-02 07:21:19.275+00	f
4140	24.175	2026-02-02 07:21:37.443+00	f
4143	23.925	2026-02-02 07:21:46.501+00	f
4146	24.175	2026-02-02 07:21:55.61+00	f
4149	24.175	2026-02-02 07:22:04.669+00	f
4152	24.175	2026-02-02 07:22:13.777+00	f
4155	23.925	2026-02-02 07:22:22.887+00	f
4158	24.2	2026-02-02 07:22:31.948+00	f
4161	24.175	2026-02-02 07:22:41.056+00	f
4168	24.2	2026-02-02 07:23:02.259+00	f
4171	24.2	2026-02-02 07:23:12.434+00	f
4174	24.2	2026-02-02 07:23:20.427+00	f
4177	24.2	2026-02-02 07:23:29.486+00	f
4183	24.2	2026-02-02 07:23:47.654+00	f
4186	24.2	2026-02-02 07:23:56.761+00	f
4189	24.2	2026-02-02 07:24:05.822+00	f
4195	24.2	2026-02-02 07:24:23.989+00	f
4198	24.2	2026-02-02 07:24:33.095+00	f
4202	24.225	2026-02-02 07:24:45.192+00	f
4206	24.2	2026-02-02 07:24:57.287+00	f
4210	24.225	2026-02-02 07:25:09.432+00	f
4214	24.225	2026-02-02 07:25:21.527+00	f
4217	24.225	2026-02-02 07:25:30.635+00	f
4220	24.225	2026-02-02 07:25:39.695+00	f
4223	24.225	2026-02-02 07:25:49.266+00	f
4225	24.225	2026-02-02 07:25:54.827+00	f
4226	24.225	2026-02-02 07:25:57.863+00	f
4227	24.225	2026-02-02 07:26:00.898+00	f
4228	24.225	2026-02-02 07:26:03.934+00	f
4229	24.225	2026-02-02 07:26:06.969+00	f
4230	24.225	2026-02-02 07:26:10.006+00	f
4231	24.225	2026-02-02 07:26:12.994+00	f
4232	24.225	2026-02-02 07:26:16.029+00	f
4233	24.225	2026-02-02 07:26:19.065+00	f
4234	24.225	2026-02-02 07:26:22.1+00	f
4235	24.225	2026-02-02 07:26:25.137+00	f
4236	24.225	2026-02-02 07:26:28.125+00	f
4237	24.225	2026-02-02 07:26:31.161+00	f
4238	24.225	2026-02-02 07:26:34.197+00	f
4239	24.475	2026-02-02 07:26:37.233+00	f
4240	24.225	2026-02-02 07:26:40.269+00	f
4241	24.225	2026-02-02 07:26:43.306+00	f
4242	24.225	2026-02-02 07:26:46.293+00	f
4243	24.225	2026-02-02 07:26:49.33+00	f
4244	24.225	2026-02-02 07:26:52.366+00	f
4245	24.225	2026-02-02 07:26:55.401+00	f
4246	24.225	2026-02-02 07:26:58.437+00	f
4247	24.225	2026-02-02 07:27:01.473+00	f
4248	24.225	2026-02-02 07:27:04.509+00	f
4249	24.225	2026-02-02 07:27:07.497+00	f
4250	24.475	2026-02-02 07:27:10.533+00	f
4251	24.225	2026-02-02 07:27:13.568+00	f
4252	24.225	2026-02-02 07:27:16.605+00	f
4253	24.225	2026-02-02 07:27:19.641+00	f
4254	24.225	2026-02-02 07:27:22.629+00	f
4255	24.225	2026-02-02 07:27:25.665+00	f
4256	24.225	2026-02-02 07:27:28.701+00	f
4257	24.475	2026-02-02 07:27:31.737+00	f
4258	24.225	2026-02-02 07:27:34.773+00	f
4259	24.475	2026-02-02 07:27:37.81+00	f
4260	24.225	2026-02-02 07:27:40.799+00	f
4261	24.225	2026-02-02 07:27:43.835+00	f
4262	24.225	2026-02-02 07:27:46.871+00	f
4263	24.225	2026-02-02 07:27:49.906+00	f
4264	24.225	2026-02-02 07:27:52.942+00	f
4265	24.25	2026-02-02 07:27:55.977+00	f
4266	24.5	2026-02-02 07:27:59.014+00	f
4267	24.225	2026-02-02 07:28:02.001+00	f
4268	24.25	2026-02-02 07:28:05.036+00	f
4269	24.5	2026-02-02 07:28:08.072+00	f
4270	24.25	2026-02-02 07:28:11.108+00	f
4271	24.225	2026-02-02 07:28:14.143+00	f
4272	24.25	2026-02-02 07:28:20.519+00	f
4273	24.5	2026-02-02 07:28:20.622+00	f
4274	24.5	2026-02-02 07:28:23.203+00	f
4275	24.5	2026-02-02 07:28:26.239+00	f
4276	24.25	2026-02-02 07:28:29.274+00	f
4277	24.25	2026-02-02 07:28:32.31+00	f
4278	24.25	2026-02-02 07:28:35.347+00	f
4279	24.25	2026-02-02 07:28:38.333+00	f
4280	24.25	2026-02-02 07:28:41.369+00	f
4281	24.5	2026-02-02 07:28:44.404+00	f
4282	24.25	2026-02-02 07:28:47.44+00	f
4286	24.25	2026-02-02 07:28:59.62+00	f
4290	24.25	2026-02-02 07:29:11.678+00	f
4294	24.25	2026-02-02 07:29:23.771+00	f
4298	24.5	2026-02-02 07:29:35.867+00	f
4302	24.25	2026-02-02 07:29:48.009+00	f
4306	24.25	2026-02-02 07:30:00.104+00	f
4310	24.5	2026-02-02 07:30:12.197+00	f
4314	24.25	2026-02-02 07:30:24.29+00	f
4318	24.5	2026-02-02 07:30:36.43+00	f
4322	24.5	2026-02-02 07:30:48.522+00	f
4326	24.25	2026-02-02 07:31:00.614+00	f
4330	24.25	2026-02-02 07:31:12.755+00	f
4334	24.5	2026-02-02 07:31:24.847+00	f
4338	24.25	2026-02-02 07:31:40.018+00	f
4342	24.5	2026-02-02 07:31:49.08+00	f
4346	24.25	2026-02-02 07:32:01.172+00	f
4350	24.5	2026-02-02 07:32:13.266+00	f
4354	24.25	2026-02-02 07:32:25.406+00	f
4358	24.25	2026-02-02 07:32:37.499+00	f
4362	24.5	2026-02-02 07:32:49.592+00	f
4366	24.5	2026-02-02 07:33:11.805+00	f
4370	24.5	2026-02-02 07:33:17.163+00	f
4374	24.5	2026-02-02 07:33:28.953+00	f
4378	24.5	2026-02-02 07:33:41.094+00	f
4382	24.525	2026-02-02 07:33:53.186+00	f
4386	24.525	2026-02-02 07:34:05.326+00	f
4390	24.275	2026-02-02 07:34:17.465+00	f
4394	24.525	2026-02-02 07:34:29.606+00	f
4398	24.275	2026-02-02 07:34:41.746+00	f
4402	24.525	2026-02-02 07:34:55.421+00	f
4406	24.525	2026-02-02 07:35:06.027+00	f
4410	24.275	2026-02-02 07:35:18.119+00	f
4414	24.525	2026-02-02 07:35:30.213+00	f
4418	24.525	2026-02-02 07:35:42.354+00	f
4422	24.275	2026-02-02 07:35:54.446+00	f
4426	24.525	2026-02-02 07:36:06.539+00	f
4430	24.525	2026-02-02 07:36:18.68+00	f
4434	24.525	2026-02-02 07:36:30.772+00	f
4438	24.525	2026-02-02 07:36:42.865+00	f
4442	24.525	2026-02-02 07:36:55.005+00	f
4446	24.525	2026-02-02 07:37:07.098+00	f
4450	24.525	2026-02-02 07:37:19.191+00	f
4454	24.525	2026-02-02 07:37:31.333+00	f
4458	24.525	2026-02-02 07:37:43.424+00	f
4462	24.525	2026-02-02 07:37:55.524+00	f
4466	24.525	2026-02-02 07:38:07.671+00	f
4470	24.525	2026-02-02 07:38:19.77+00	f
4474	24.525	2026-02-02 07:38:31.869+00	f
4478	24.525	2026-02-02 07:38:44.016+00	f
4482	24.525	2026-02-02 07:38:56.109+00	f
4486	24.525	2026-02-02 07:39:08.202+00	f
4490	24.275	2026-02-02 07:39:20.343+00	f
4494	24.525	2026-02-02 07:39:32.435+00	f
4498	24.525	2026-02-02 07:39:44.527+00	f
4502	24.525	2026-02-02 07:39:56.669+00	f
4506	24.55	2026-02-02 07:40:08.76+00	f
4510	24.55	2026-02-02 07:40:20.851+00	f
4514	24.55	2026-02-02 07:40:32.991+00	f
4518	24.55	2026-02-02 07:40:45.13+00	f
4521	24.55	2026-02-02 07:40:54.188+00	f
4525	24.525	2026-02-02 07:41:06.33+00	f
4529	24.55	2026-02-02 07:41:18.424+00	f
4533	24.55	2026-02-02 07:41:30.563+00	f
4537	24.525	2026-02-02 07:41:42.703+00	f
4541	24.525	2026-02-02 07:41:54.845+00	f
4545	24.525	2026-02-02 07:42:06.985+00	f
4549	24.55	2026-02-02 07:42:19.127+00	f
4553	24.55	2026-02-02 07:42:31.267+00	f
4557	24.55	2026-02-02 07:42:43.405+00	f
4561	24.55	2026-02-02 07:42:56.795+00	f
4565	24.55	2026-02-02 07:43:07.638+00	f
4569	24.55	2026-02-02 07:43:19.776+00	f
4573	24.55	2026-02-02 07:43:31.917+00	f
4577	24.55	2026-02-02 07:43:44.056+00	f
4581	24.55	2026-02-02 07:43:56.195+00	f
4585	24.55	2026-02-02 07:44:08.334+00	f
4589	24.55	2026-02-02 07:44:20.475+00	f
4593	24.55	2026-02-02 07:44:32.614+00	f
4597	24.55	2026-02-02 07:44:44.706+00	f
4601	24.55	2026-02-02 07:44:56.846+00	f
4605	24.55	2026-02-02 07:45:08.984+00	f
4609	24.55	2026-02-02 07:45:21.077+00	f
4613	24.55	2026-02-02 07:45:33.217+00	f
4617	24.55	2026-02-02 07:45:45.359+00	f
4621	24.55	2026-02-02 07:45:57.498+00	f
4625	24.55	2026-02-02 07:46:09.639+00	f
4629	24.55	2026-02-02 07:46:21.778+00	f
4633	24.55	2026-02-02 07:46:33.92+00	f
4637	24.55	2026-02-02 07:46:46.06+00	f
4741	24.575	2026-02-02 07:52:01.714+00	f
4745	24.575	2026-02-02 07:52:13.855+00	f
4749	24.575	2026-02-02 07:52:26.054+00	f
4753	24.575	2026-02-02 07:52:38.135+00	f
4757	24.575	2026-02-02 07:52:50.754+00	f
4761	24.575	2026-02-02 07:53:02.417+00	f
4765	24.575	2026-02-02 07:53:14.557+00	f
4769	24.575	2026-02-02 07:53:26.698+00	f
4773	24.575	2026-02-02 07:53:38.839+00	f
4777	24.575	2026-02-02 07:53:50.979+00	f
4781	24.575	2026-02-02 07:54:03.12+00	f
4785	24.575	2026-02-02 07:54:15.26+00	f
4789	24.575	2026-02-02 07:54:27.401+00	f
4793	24.575	2026-02-02 07:54:39.542+00	f
4797	24.575	2026-02-02 07:54:51.682+00	f
4801	24.575	2026-02-02 07:55:03.822+00	f
4805	24.575	2026-02-02 07:55:15.964+00	f
4809	24.575	2026-02-02 07:55:28.148+00	f
4813	24.575	2026-02-02 07:55:40.244+00	f
4817	24.575	2026-02-02 07:55:52.385+00	f
4821	24.575	2026-02-02 07:56:04.526+00	f
4825	24.575	2026-02-02 07:56:16.666+00	f
4829	24.575	2026-02-02 07:56:28.807+00	f
4833	24.575	2026-02-02 07:56:40.947+00	f
4837	24.575	2026-02-02 07:56:53.088+00	f
4841	24.575	2026-02-02 07:57:05.229+00	f
4845	24.575	2026-02-02 07:57:17.369+00	f
4849	24.575	2026-02-02 07:57:29.509+00	f
4853	24.575	2026-02-02 07:57:41.651+00	f
4857	24.575	2026-02-02 07:57:53.791+00	f
4861	24.575	2026-02-02 07:58:05.931+00	f
4865	24.575	2026-02-02 07:58:18.072+00	f
4869	24.575	2026-02-02 07:58:30.213+00	f
4873	24.575	2026-02-02 07:58:42.353+00	f
4877	24.575	2026-02-02 07:58:54.494+00	f
4881	24.575	2026-02-02 07:59:06.634+00	f
4885	24.55	2026-02-02 07:59:18.775+00	f
4889	24.55	2026-02-02 07:59:30.916+00	f
4893	24.575	2026-02-02 07:59:43.056+00	f
4897	24.55	2026-02-02 07:59:55.196+00	f
4901	24.55	2026-02-02 08:00:07.338+00	f
4905	24.575	2026-02-02 08:00:19.478+00	f
4909	24.55	2026-02-02 08:00:31.617+00	f
4913	24.55	2026-02-02 08:00:43.759+00	f
4917	24.55	2026-02-02 08:00:55.943+00	f
4921	24.55	2026-02-02 08:01:08.04+00	f
4283	24.25	2026-02-02 07:28:50.475+00	f
4287	24.25	2026-02-02 07:29:02.57+00	f
4291	24.25	2026-02-02 07:29:14.664+00	f
4295	24.25	2026-02-02 07:29:26.807+00	f
4299	24.25	2026-02-02 07:29:38.902+00	f
4303	24.5	2026-02-02 07:29:51.046+00	f
4307	24.5	2026-02-02 07:30:03.14+00	f
4311	24.25	2026-02-02 07:30:15.232+00	f
4315	24.25	2026-02-02 07:30:27.326+00	f
4319	24.5	2026-02-02 07:30:39.465+00	f
4323	24.5	2026-02-02 07:30:51.557+00	f
4327	24.25	2026-02-02 07:31:03.65+00	f
4331	24.25	2026-02-02 07:31:15.79+00	f
4335	24.25	2026-02-02 07:31:27.881+00	f
4339	24.25	2026-02-02 07:31:40.282+00	f
4343	24.25	2026-02-02 07:31:52.115+00	f
4347	24.5	2026-02-02 07:32:04.208+00	f
4351	24.25	2026-02-02 07:32:16.301+00	f
4355	24.5	2026-02-02 07:32:30.002+00	f
4359	24.5	2026-02-02 07:32:40.534+00	f
4363	24.25	2026-02-02 07:33:02.637+00	f
4367	24.5	2026-02-02 07:33:12.88+00	f
4371	24.5	2026-02-02 07:33:19.896+00	f
4375	24.5	2026-02-02 07:33:31.988+00	f
4379	24.525	2026-02-02 07:33:45.983+00	f
4383	24.525	2026-02-02 07:33:56.221+00	f
4387	24.525	2026-02-02 07:34:08.36+00	f
4391	24.275	2026-02-02 07:34:20.501+00	f
4395	24.525	2026-02-02 07:34:32.64+00	f
4399	24.525	2026-02-02 07:34:44.781+00	f
4403	24.525	2026-02-02 07:34:56.921+00	f
4407	24.525	2026-02-02 07:35:09.014+00	f
4411	24.525	2026-02-02 07:35:21.155+00	f
4415	24.525	2026-02-02 07:35:33.248+00	f
4419	24.525	2026-02-02 07:35:45.341+00	f
4423	24.525	2026-02-02 07:35:57.481+00	f
4427	24.525	2026-02-02 07:36:09.574+00	f
4431	24.275	2026-02-02 07:36:21.667+00	f
4435	24.525	2026-02-02 07:36:33.807+00	f
4439	24.275	2026-02-02 07:36:45.899+00	f
4443	24.525	2026-02-02 07:37:01.49+00	f
4447	24.525	2026-02-02 07:37:10.134+00	f
4451	24.525	2026-02-02 07:37:22.226+00	f
4455	24.525	2026-02-02 07:37:34.319+00	f
4459	24.525	2026-02-02 07:37:46.461+00	f
4463	24.525	2026-02-02 07:37:58.56+00	f
4467	24.525	2026-02-02 07:38:10.659+00	f
4471	24.525	2026-02-02 07:38:22.807+00	f
4475	24.525	2026-02-02 07:38:34.905+00	f
4479	24.525	2026-02-02 07:38:48.5+00	f
4483	24.525	2026-02-02 07:38:59.144+00	f
4487	24.525	2026-02-02 07:39:11.237+00	f
4491	24.275	2026-02-02 07:39:23.33+00	f
4495	24.525	2026-02-02 07:39:35.469+00	f
4499	24.525	2026-02-02 07:39:47.562+00	f
4503	24.525	2026-02-02 07:39:59.655+00	f
4507	24.55	2026-02-02 07:40:11.795+00	f
4511	24.55	2026-02-02 07:40:23.886+00	f
4515	24.55	2026-02-02 07:40:36.026+00	f
4519	24.55	2026-02-02 07:40:48.166+00	f
4522	24.525	2026-02-02 07:40:57.223+00	f
4526	24.55	2026-02-02 07:41:09.317+00	f
4530	24.55	2026-02-02 07:41:21.458+00	f
4534	24.55	2026-02-02 07:41:33.598+00	f
4538	24.55	2026-02-02 07:41:45.737+00	f
4542	24.55	2026-02-02 07:41:57.88+00	f
4546	24.55	2026-02-02 07:42:10.02+00	f
4550	24.55	2026-02-02 07:42:22.162+00	f
4554	24.55	2026-02-02 07:42:34.301+00	f
4558	24.55	2026-02-02 07:42:46.44+00	f
4562	24.55	2026-02-02 07:42:58.581+00	f
4566	24.55	2026-02-02 07:43:10.672+00	f
4570	24.55	2026-02-02 07:43:22.812+00	f
4574	24.55	2026-02-02 07:43:34.951+00	f
4578	24.55	2026-02-02 07:43:47.091+00	f
4582	24.55	2026-02-02 07:43:59.229+00	f
4586	24.55	2026-02-02 07:44:11.369+00	f
4590	24.55	2026-02-02 07:44:23.51+00	f
4594	24.55	2026-02-02 07:44:35.65+00	f
4598	24.55	2026-02-02 07:44:47.741+00	f
4602	24.55	2026-02-02 07:44:59.88+00	f
4606	24.55	2026-02-02 07:45:12.02+00	f
4610	24.55	2026-02-02 07:45:24.111+00	f
4614	24.55	2026-02-02 07:45:36.253+00	f
4618	24.55	2026-02-02 07:45:48.393+00	f
4622	24.55	2026-02-02 07:46:00.533+00	f
4626	24.575	2026-02-02 07:46:14.45+00	f
4630	24.55	2026-02-02 07:46:24.813+00	f
4634	24.55	2026-02-02 07:46:36.955+00	f
4638	24.55	2026-02-02 07:46:49.096+00	f
4742	24.575	2026-02-02 07:52:04.75+00	f
4746	24.575	2026-02-02 07:52:16.891+00	f
4750	24.575	2026-02-02 07:52:29.03+00	f
4754	24.575	2026-02-02 07:52:41.171+00	f
4758	24.575	2026-02-02 07:52:53.312+00	f
4762	24.575	2026-02-02 07:53:05.453+00	f
4766	24.575	2026-02-02 07:53:17.593+00	f
4770	24.575	2026-02-02 07:53:29.733+00	f
4774	24.575	2026-02-02 07:53:41.874+00	f
4778	24.575	2026-02-02 07:53:54.015+00	f
4782	24.575	2026-02-02 07:54:06.154+00	f
4786	24.575	2026-02-02 07:54:18.296+00	f
4790	24.575	2026-02-02 07:54:30.436+00	f
4794	24.575	2026-02-02 07:54:42.578+00	f
4798	24.575	2026-02-02 07:54:54.717+00	f
4802	24.575	2026-02-02 07:55:06.858+00	f
4806	24.575	2026-02-02 07:55:18.999+00	f
4810	24.575	2026-02-02 07:55:31.14+00	f
4814	24.575	2026-02-02 07:55:43.279+00	f
4818	24.575	2026-02-02 07:55:55.42+00	f
4822	24.575	2026-02-02 07:56:07.561+00	f
4826	24.575	2026-02-02 07:56:19.702+00	f
4830	24.575	2026-02-02 07:56:31.841+00	f
4834	24.575	2026-02-02 07:56:43.983+00	f
4838	24.575	2026-02-02 07:56:56.123+00	f
4842	24.575	2026-02-02 07:57:08.265+00	f
4846	24.575	2026-02-02 07:57:20.404+00	f
4850	24.575	2026-02-02 07:57:32.545+00	f
4854	24.55	2026-02-02 07:57:44.685+00	f
4858	24.575	2026-02-02 07:57:56.827+00	f
4862	24.575	2026-02-02 07:58:08.967+00	f
4866	24.575	2026-02-02 07:58:21.107+00	f
4870	24.575	2026-02-02 07:58:33.248+00	f
4874	24.575	2026-02-02 07:58:45.389+00	f
4878	24.575	2026-02-02 07:58:57.528+00	f
4882	24.55	2026-02-02 07:59:09.67+00	f
4886	24.55	2026-02-02 07:59:21.81+00	f
4890	24.55	2026-02-02 07:59:33.952+00	f
4894	24.575	2026-02-02 07:59:46.091+00	f
4898	24.55	2026-02-02 07:59:58.232+00	f
4902	24.55	2026-02-02 08:00:10.396+00	f
4906	24.575	2026-02-02 08:00:22.514+00	f
4910	24.55	2026-02-02 08:00:34.653+00	f
4914	24.55	2026-02-02 08:00:46.794+00	f
4918	24.55	2026-02-02 08:00:58.935+00	f
4922	24.55	2026-02-02 08:01:11.076+00	f
4284	24.25	2026-02-02 07:28:53.511+00	f
4288	24.25	2026-02-02 07:29:05.605+00	f
4292	24.25	2026-02-02 07:29:17.7+00	f
4296	24.25	2026-02-02 07:29:29.844+00	f
4300	24.25	2026-02-02 07:29:45.421+00	f
4304	24.5	2026-02-02 07:29:54.032+00	f
4308	24.25	2026-02-02 07:30:06.175+00	f
4312	24.5	2026-02-02 07:30:18.268+00	f
4316	24.25	2026-02-02 07:30:30.36+00	f
4320	24.25	2026-02-02 07:30:42.452+00	f
4324	24.5	2026-02-02 07:30:54.592+00	f
4328	24.25	2026-02-02 07:31:06.684+00	f
4332	24.5	2026-02-02 07:31:18.777+00	f
4336	24.5	2026-02-02 07:31:30.917+00	f
4340	24.5	2026-02-02 07:31:43.01+00	f
4344	24.5	2026-02-02 07:31:55.102+00	f
4348	24.25	2026-02-02 07:32:07.243+00	f
4352	24.5	2026-02-02 07:32:19.336+00	f
4356	24.5	2026-02-02 07:32:31.428+00	f
4360	24.25	2026-02-02 07:32:43.569+00	f
4364	24.5	2026-02-02 07:33:09.674+00	f
4368	24.5	2026-02-02 07:33:14.953+00	f
4372	24.5	2026-02-02 07:33:22.932+00	f
4376	24.5	2026-02-02 07:33:35.023+00	f
4380	24.525	2026-02-02 07:33:47.117+00	f
4384	24.525	2026-02-02 07:33:59.256+00	f
4388	24.525	2026-02-02 07:34:11.395+00	f
4392	24.525	2026-02-02 07:34:23.535+00	f
4396	24.525	2026-02-02 07:34:35.676+00	f
4400	24.525	2026-02-02 07:34:48.506+00	f
4404	24.525	2026-02-02 07:34:59.956+00	f
4408	24.275	2026-02-02 07:35:12.049+00	f
4412	24.525	2026-02-02 07:35:24.191+00	f
4416	24.525	2026-02-02 07:35:36.283+00	f
4420	24.525	2026-02-02 07:35:48.376+00	f
4424	24.525	2026-02-02 07:36:01.817+00	f
4428	24.525	2026-02-02 07:36:12.609+00	f
4432	24.525	2026-02-02 07:36:24.703+00	f
4436	24.525	2026-02-02 07:36:36.843+00	f
4440	24.525	2026-02-02 07:36:48.934+00	f
4444	24.525	2026-02-02 07:37:01.559+00	f
4448	24.525	2026-02-02 07:37:13.169+00	f
4452	24.525	2026-02-02 07:37:25.261+00	f
4456	24.525	2026-02-02 07:37:37.355+00	f
4460	24.525	2026-02-02 07:37:49.499+00	f
4464	24.525	2026-02-02 07:38:01.597+00	f
4468	24.525	2026-02-02 07:38:14.949+00	f
4472	24.275	2026-02-02 07:38:25.844+00	f
4476	24.525	2026-02-02 07:38:37.941+00	f
4480	24.525	2026-02-02 07:38:50.038+00	f
4484	24.525	2026-02-02 07:39:02.18+00	f
4488	24.525	2026-02-02 07:39:14.272+00	f
4492	24.525	2026-02-02 07:39:26.365+00	f
4496	24.525	2026-02-02 07:39:38.505+00	f
4500	24.525	2026-02-02 07:39:50.597+00	f
4504	24.525	2026-02-02 07:40:02.691+00	f
4508	24.55	2026-02-02 07:40:14.829+00	f
4512	24.55	2026-02-02 07:40:26.92+00	f
4516	24.55	2026-02-02 07:40:39.061+00	f
4520	24.55	2026-02-02 07:40:51.152+00	f
4523	24.525	2026-02-02 07:41:00.259+00	f
4527	24.55	2026-02-02 07:41:12.352+00	f
4531	24.55	2026-02-02 07:41:24.493+00	f
4535	24.55	2026-02-02 07:41:36.632+00	f
4539	24.55	2026-02-02 07:41:48.773+00	f
4543	24.55	2026-02-02 07:42:00.915+00	f
4547	24.55	2026-02-02 07:42:13.056+00	f
4551	24.55	2026-02-02 07:42:25.197+00	f
4555	24.55	2026-02-02 07:42:37.336+00	f
4559	24.55	2026-02-02 07:42:49.476+00	f
4563	24.55	2026-02-02 07:43:01.616+00	f
4567	24.55	2026-02-02 07:43:13.707+00	f
4571	24.55	2026-02-02 07:43:25.848+00	f
4575	24.55	2026-02-02 07:43:37.986+00	f
4579	24.55	2026-02-02 07:43:50.125+00	f
4583	24.55	2026-02-02 07:44:02.265+00	f
4587	24.55	2026-02-02 07:44:14.403+00	f
4591	24.55	2026-02-02 07:44:26.545+00	f
4595	24.55	2026-02-02 07:44:38.636+00	f
4599	24.55	2026-02-02 07:44:50.776+00	f
4603	24.55	2026-02-02 07:45:02.915+00	f
4607	24.55	2026-02-02 07:45:15.057+00	f
4611	24.55	2026-02-02 07:45:27.146+00	f
4615	24.55	2026-02-02 07:45:39.288+00	f
4619	24.55	2026-02-02 07:45:51.429+00	f
4623	24.55	2026-02-02 07:46:03.568+00	f
4627	24.55	2026-02-02 07:46:15.709+00	f
4631	24.55	2026-02-02 07:46:27.848+00	f
4635	24.55	2026-02-02 07:46:39.991+00	f
4925	24.55	2026-02-02 08:01:20.181+00	f
4929	24.55	2026-02-02 08:01:32.321+00	f
4933	24.55	2026-02-02 08:01:44.461+00	f
4939	24.55	2026-02-02 08:02:02.582+00	f
4943	24.55	2026-02-02 08:02:14.722+00	f
4947	24.55	2026-02-02 08:02:26.861+00	f
4951	24.55	2026-02-02 08:02:39.003+00	f
4955	24.55	2026-02-02 08:02:51.143+00	f
4959	24.55	2026-02-02 08:03:03.284+00	f
4963	24.525	2026-02-02 08:03:15.375+00	f
4967	24.55	2026-02-02 08:03:27.515+00	f
4970	24.525	2026-02-02 08:03:36.598+00	f
4974	24.525	2026-02-02 08:03:48.74+00	f
4978	24.525	2026-02-02 08:04:00.835+00	f
4982	24.525	2026-02-02 08:04:12.928+00	f
4986	24.5	2026-02-02 08:04:25.071+00	f
4990	24.5	2026-02-02 08:04:37.165+00	f
4994	24.5	2026-02-02 08:04:49.258+00	f
4998	24.475	2026-02-02 08:05:01.403+00	f
5002	24.475	2026-02-02 08:05:13.548+00	f
5006	24.475	2026-02-02 08:05:25.69+00	f
5010	24.7	2026-02-02 08:05:37.836+00	f
5014	24.45	2026-02-02 08:05:49.956+00	f
5018	24.7	2026-02-02 08:06:02.081+00	f
5022	24.7	2026-02-02 08:06:14.155+00	f
5028	24.45	2026-02-02 08:06:32.277+00	f
5032	24.2	2026-02-02 08:06:44.376+00	f
5036	24.2	2026-02-02 08:06:56.473+00	f
5040	24.425	2026-02-02 08:07:08.547+00	f
5044	24.425	2026-02-02 08:07:20.595+00	f
5048	24.425	2026-02-02 08:07:32.67+00	f
5052	24.425	2026-02-02 08:07:44.695+00	f
5057	24.425	2026-02-02 08:07:59.756+00	f
5060	24.425	2026-02-02 08:08:08.793+00	f
5063	24.425	2026-02-02 08:08:17.83+00	f
5066	24.4	2026-02-02 08:08:26.867+00	f
5069	24.425	2026-02-02 08:08:35.932+00	f
5072	24.4	2026-02-02 08:08:44.946+00	f
5075	24.425	2026-02-02 08:08:53.984+00	f
5079	24.425	2026-02-02 08:09:06.033+00	f
5083	24.4	2026-02-02 08:09:18.107+00	f
5087	24.425	2026-02-02 08:09:30.156+00	f
5091	24.4	2026-02-02 08:09:42.256+00	f
5098	24.4	2026-02-02 08:10:03.46+00	f
5102	24.15	2026-02-02 08:10:15.605+00	f
5106	24.15	2026-02-02 08:10:27.75+00	f
5110	24.15	2026-02-02 08:10:39.894+00	f
4285	24.25	2026-02-02 07:28:56.548+00	f
4289	24.25	2026-02-02 07:29:08.641+00	f
4293	24.25	2026-02-02 07:29:20.736+00	f
4297	24.5	2026-02-02 07:29:32.83+00	f
4301	24.5	2026-02-02 07:29:45.571+00	f
4305	24.25	2026-02-02 07:29:57.069+00	f
4309	24.5	2026-02-02 07:30:09.162+00	f
4313	24.25	2026-02-02 07:30:21.303+00	f
4317	24.5	2026-02-02 07:30:35.869+00	f
4321	24.25	2026-02-02 07:30:45.487+00	f
4325	24.5	2026-02-02 07:30:57.628+00	f
4329	24.5	2026-02-02 07:31:10.575+00	f
4333	24.5	2026-02-02 07:31:21.812+00	f
4337	24.5	2026-02-02 07:31:39.926+00	f
4341	24.5	2026-02-02 07:31:46.044+00	f
4345	24.5	2026-02-02 07:31:58.138+00	f
4349	24.5	2026-02-02 07:32:10.279+00	f
4353	24.5	2026-02-02 07:32:22.37+00	f
4357	24.25	2026-02-02 07:32:34.464+00	f
4361	24.5	2026-02-02 07:32:46.605+00	f
4365	24.5	2026-02-02 07:33:11.735+00	f
4369	24.5	2026-02-02 07:33:15.031+00	f
4373	24.25	2026-02-02 07:33:25.918+00	f
4377	24.5	2026-02-02 07:33:38.058+00	f
4381	24.275	2026-02-02 07:33:50.152+00	f
4385	24.275	2026-02-02 07:34:02.291+00	f
4389	24.275	2026-02-02 07:34:14.429+00	f
4393	24.525	2026-02-02 07:34:26.57+00	f
4397	24.275	2026-02-02 07:34:38.711+00	f
4401	24.525	2026-02-02 07:34:50.85+00	f
4405	24.275	2026-02-02 07:35:02.991+00	f
4409	24.525	2026-02-02 07:35:15.084+00	f
4413	24.525	2026-02-02 07:35:27.93+00	f
4417	24.525	2026-02-02 07:35:39.319+00	f
4421	24.525	2026-02-02 07:35:51.843+00	f
4425	24.525	2026-02-02 07:36:03.504+00	f
4429	24.525	2026-02-02 07:36:16.202+00	f
4433	24.275	2026-02-02 07:36:27.737+00	f
4437	24.525	2026-02-02 07:36:39.83+00	f
4441	24.525	2026-02-02 07:36:51.97+00	f
4445	24.525	2026-02-02 07:37:04.062+00	f
4449	24.525	2026-02-02 07:37:16.156+00	f
4453	24.525	2026-02-02 07:37:28.297+00	f
4457	24.525	2026-02-02 07:37:40.39+00	f
4461	24.525	2026-02-02 07:37:52.487+00	f
4465	24.525	2026-02-02 07:38:04.634+00	f
4469	24.525	2026-02-02 07:38:16.732+00	f
4473	24.525	2026-02-02 07:38:28.832+00	f
4477	24.525	2026-02-02 07:38:40.978+00	f
4481	24.275	2026-02-02 07:38:53.073+00	f
4485	24.525	2026-02-02 07:39:05.166+00	f
4489	24.525	2026-02-02 07:39:19.751+00	f
4493	24.525	2026-02-02 07:39:29.4+00	f
4497	24.525	2026-02-02 07:39:41.492+00	f
4501	24.525	2026-02-02 07:39:53.633+00	f
4505	24.55	2026-02-02 07:40:05.725+00	f
4509	24.55	2026-02-02 07:40:17.865+00	f
4513	24.55	2026-02-02 07:40:29.955+00	f
4517	24.55	2026-02-02 07:40:42.095+00	f
4524	24.525	2026-02-02 07:41:03.295+00	f
4528	24.55	2026-02-02 07:41:15.388+00	f
4532	24.55	2026-02-02 07:41:27.528+00	f
4536	24.55	2026-02-02 07:41:39.668+00	f
4540	24.525	2026-02-02 07:41:51.808+00	f
4544	24.525	2026-02-02 07:42:03.95+00	f
4548	24.55	2026-02-02 07:42:16.092+00	f
4552	24.55	2026-02-02 07:42:28.231+00	f
4556	24.55	2026-02-02 07:42:40.37+00	f
4560	24.55	2026-02-02 07:42:52.512+00	f
4564	24.55	2026-02-02 07:43:04.651+00	f
4568	24.55	2026-02-02 07:43:16.742+00	f
4572	24.55	2026-02-02 07:43:28.882+00	f
4576	24.55	2026-02-02 07:43:41.021+00	f
4580	24.55	2026-02-02 07:43:53.16+00	f
4584	24.55	2026-02-02 07:44:05.3+00	f
4588	24.55	2026-02-02 07:44:17.438+00	f
4592	24.55	2026-02-02 07:44:29.579+00	f
4596	24.55	2026-02-02 07:44:41.671+00	f
4600	24.55	2026-02-02 07:44:53.81+00	f
4604	24.55	2026-02-02 07:45:05.95+00	f
4608	24.55	2026-02-02 07:45:18.042+00	f
4612	24.55	2026-02-02 07:45:30.181+00	f
4616	24.55	2026-02-02 07:45:42.324+00	f
4620	24.55	2026-02-02 07:45:54.464+00	f
4624	24.55	2026-02-02 07:46:06.603+00	f
4628	24.55	2026-02-02 07:46:18.743+00	f
4632	24.55	2026-02-02 07:46:30.884+00	f
4636	24.55	2026-02-02 07:46:43.025+00	f
4926	24.55	2026-02-02 08:01:23.215+00	f
4930	24.55	2026-02-02 08:01:35.357+00	f
4936	24.55	2026-02-02 08:01:53.531+00	f
4940	24.55	2026-02-02 08:02:05.617+00	f
4944	24.55	2026-02-02 08:02:17.757+00	f
4948	24.55	2026-02-02 08:02:29.897+00	f
4952	24.55	2026-02-02 08:02:42.037+00	f
4956	24.55	2026-02-02 08:02:54.178+00	f
4960	24.525	2026-02-02 08:03:06.27+00	f
4964	24.55	2026-02-02 08:03:18.41+00	f
4968	24.55	2026-02-02 08:03:30.55+00	f
4971	24.525	2026-02-02 08:03:39.633+00	f
4975	24.525	2026-02-02 08:03:51.727+00	f
4979	24.525	2026-02-02 08:04:03.87+00	f
4983	24.525	2026-02-02 08:04:15.964+00	f
4987	24.5	2026-02-02 08:04:28.106+00	f
4991	24.5	2026-02-02 08:04:40.201+00	f
4995	24.5	2026-02-02 08:04:52.295+00	f
4999	24.475	2026-02-02 08:05:04.439+00	f
5003	24.475	2026-02-02 08:05:16.583+00	f
5007	24.475	2026-02-02 08:05:28.728+00	f
5011	24.45	2026-02-02 08:05:40.872+00	f
5015	24.2	2026-02-02 08:05:52.993+00	f
5019	24.2	2026-02-02 08:06:05.068+00	f
5025	24.45	2026-02-02 08:06:23.217+00	f
5029	24.45	2026-02-02 08:06:35.315+00	f
5033	24.45	2026-02-02 08:06:47.413+00	f
5037	24.7	2026-02-02 08:06:59.511+00	f
5041	24.425	2026-02-02 08:07:11.558+00	f
5045	24.175	2026-02-02 08:07:23.632+00	f
5049	24.175	2026-02-02 08:07:35.658+00	f
5053	24.425	2026-02-02 08:07:47.708+00	f
5056	24.425	2026-02-02 08:07:56.745+00	f
5059	24.175	2026-02-02 08:08:05.782+00	f
5062	24.425	2026-02-02 08:08:14.819+00	f
5065	24.425	2026-02-02 08:08:23.856+00	f
5068	24.4	2026-02-02 08:08:32.893+00	f
5078	24.425	2026-02-02 08:09:03.021+00	f
5082	24.175	2026-02-02 08:09:15.07+00	f
5086	24.425	2026-02-02 08:09:27.119+00	f
5090	24.15	2026-02-02 08:09:39.219+00	f
5094	24.4	2026-02-02 08:09:51.316+00	f
5097	24.4	2026-02-02 08:10:00.425+00	f
5101	24.15	2026-02-02 08:10:12.568+00	f
5105	24.15	2026-02-02 08:10:24.714+00	f
5109	24.15	2026-02-02 08:10:36.859+00	f
5113	24.15	2026-02-02 08:10:49.002+00	f
5116	24.4	2026-02-02 08:10:58.11+00	f
5305	24.375	2026-02-02 08:20:49.283+00	f
5309	24.125	2026-02-02 08:21:01.42+00	f
5313	24.125	2026-02-02 08:21:13.555+00	f
5317	24.125	2026-02-02 08:21:25.691+00	f
5321	24.125	2026-02-02 08:21:37.827+00	f
5325	24.375	2026-02-02 08:21:49.964+00	f
5329	24.125	2026-02-02 08:22:02.1+00	f
5333	24.125	2026-02-02 08:22:14.234+00	f
5337	24.125	2026-02-02 08:22:26.37+00	f
5341	24.375	2026-02-02 08:22:38.506+00	f
5345	24.125	2026-02-02 08:22:50.644+00	f
5349	24.125	2026-02-02 08:23:02.78+00	f
5353	24.125	2026-02-02 08:23:14.916+00	f
5357	24.125	2026-02-02 08:23:27.051+00	f
5361	24.15	2026-02-02 08:23:39.185+00	f
5365	24.4	2026-02-02 08:23:51.323+00	f
5366	24.15	2026-02-02 08:23:54.367+00	f
5370	24.65	2026-02-02 08:24:06.475+00	f
5374	24.15	2026-02-02 08:24:18.56+00	f
5375	24.45	2026-02-02 08:29:06.57+00	t
5377	24.2	2026-02-02 08:29:12.635+00	t
5381	24.425	2026-02-02 08:29:24.728+00	t
5383	24.175	2026-02-02 08:29:30.795+00	t
5386	24.425	2026-02-02 08:29:39.898+00	t
5389	24.425	2026-02-02 08:29:49+00	t
5392	24.425	2026-02-02 08:29:58.101+00	t
5398	24.45	2026-02-02 08:30:16.304+00	t
5401	24.45	2026-02-02 08:30:25.407+00	t
5404	24.45	2026-02-02 08:30:34.509+00	t
5413	24.45	2026-02-02 08:31:01.731+00	t
5415	24.45	2026-02-02 08:31:07.803+00	t
5418	24.475	2026-02-02 08:31:16.859+00	t
5420	24.475	2026-02-02 08:31:22.935+00	t
5424	24.475	2026-02-02 08:31:35.046+00	t
5427	24.475	2026-02-02 08:31:44.151+00	t
5431	24.475	2026-02-02 08:31:56.292+00	t
5448	24.475	2026-02-02 08:32:47.781+00	t
5449	24.475	2026-02-02 08:32:50.818+00	t
5451	24.475	2026-02-02 08:32:56.888+00	t
5454	24.225	2026-02-02 08:33:05.993+00	t
5457	24.725	2026-02-02 08:33:15.098+00	t
5460	24.475	2026-02-02 08:33:24.205+00	t
5463	24.475	2026-02-02 08:33:33.309+00	t
5466	24.475	2026-02-02 08:33:42.416+00	t
5469	24.475	2026-02-02 08:33:51.521+00	t
5471	24.475	2026-02-02 08:33:57.598+00	t
5478	24.475	2026-02-02 08:34:18.797+00	t
5483	24.725	2026-02-02 08:34:33.976+00	t
5488	24.475	2026-02-02 08:34:49.151+00	t
5493	24.475	2026-02-02 08:35:04.326+00	t
5498	24.475	2026-02-02 08:35:19.501+00	t
5503	24.475	2026-02-02 08:35:34.678+00	t
5508	24.475	2026-02-02 08:35:49.807+00	t
5513	24.475	2026-02-02 08:36:04.983+00	t
5518	24.475	2026-02-02 08:36:20.159+00	t
5523	24.5	2026-02-02 08:36:35.337+00	t
5528	24.475	2026-02-02 08:36:50.467+00	t
5530	24.475	2026-02-02 08:36:56.523+00	t
5535	24.5	2026-02-02 08:37:11.624+00	t
5540	24.475	2026-02-02 08:37:26.71+00	t
5545	24.475	2026-02-02 08:37:41.797+00	t
5550	24.5	2026-02-02 08:37:56.886+00	t
5555	24.5	2026-02-02 08:38:12.1+00	t
5560	24.5	2026-02-02 08:38:27.207+00	t
5565	24.475	2026-02-02 08:38:42.31+00	t
5570	24.475	2026-02-02 08:38:57.409+00	t
5575	24.475	2026-02-02 08:39:12.433+00	t
5580	24.45	2026-02-02 08:39:27.562+00	t
5587	24.15	2026-02-02 08:47:31.186+00	t
5592	24.15	2026-02-02 08:47:42.326+00	t
5597	24.15	2026-02-02 08:47:59.402+00	t
5602	24.125	2026-02-02 08:48:10.144+00	t
5607	24.125	2026-02-02 08:48:14.365+00	t
5612	24.125	2026-02-02 08:48:27.785+00	t
5617	24.125	2026-02-02 08:48:42.918+00	t
5622	24.125	2026-02-02 08:48:59.039+00	t
5635	24.1	2026-02-02 08:59:17.924+00	t
5643	24.1	2026-02-02 08:59:52.786+00	t
5648	24.075	2026-02-02 09:00:07.922+00	t
5653	24.1	2026-02-02 09:00:31.168+00	t
5658	24.1	2026-02-02 09:00:50.824+00	t
5663	24.1	2026-02-02 09:00:56.448+00	t
5675	24.0	2026-02-02 09:19:41.323+00	t
5680	24.0	2026-02-02 09:19:49.17+00	t
5684	24.0	2026-02-02 09:19:52.943+00	t
5688	24.0	2026-02-02 09:20:05.011+00	t
5693	24.0	2026-02-02 09:20:20.176+00	t
5698	24.0	2026-02-02 09:20:35.341+00	t
5703	23.925	2026-02-02 09:29:41.397+00	f
5707	23.925	2026-02-02 09:30:02.618+00	f
5712	23.925	2026-02-02 09:30:21.007+00	f
5717	23.9	2026-02-02 09:33:14.551+00	f
5722	23.625	2026-02-02 09:33:49.547+00	f
5727	23.625	2026-02-02 09:34:15.086+00	f
5732	23.35	2026-02-02 09:34:27.328+00	f
5737	23.35	2026-02-02 09:34:41.741+00	f
5742	23.325	2026-02-02 09:34:45.968+00	f
5747	23.325	2026-02-02 09:34:51.588+00	f
5752	23.3	2026-02-02 09:35:06.716+00	f
5757	23.3	2026-02-02 09:35:21.843+00	f
5762	23.275	2026-02-02 09:35:37.017+00	f
5767	23.275	2026-02-02 09:35:52.193+00	f
5772	23.25	2026-02-02 09:36:26.66+00	f
5777	23.25	2026-02-02 09:36:37.572+00	f
5782	22.875	2026-02-02 09:41:22.615+00	f
5787	22.875	2026-02-02 09:41:39.683+00	f
5792	22.6	2026-02-02 09:41:52.965+00	f
5797	22.85	2026-02-02 09:42:18.149+00	f
5802	22.85	2026-02-02 09:42:26.347+00	f
5807	22.85	2026-02-02 09:42:41.471+00	f
5812	22.6	2026-02-02 09:43:06.605+00	f
5817	22.6	2026-02-02 09:43:21.141+00	f
5822	22.85	2026-02-02 09:43:29.881+00	f
5827	22.6	2026-02-02 09:43:50.515+00	f
5832	22.6	2026-02-02 09:44:00.131+00	f
5837	22.6	2026-02-02 09:44:15.305+00	f
5842	22.6	2026-02-02 09:44:30.429+00	f
5847	22.575	2026-02-02 09:44:45.605+00	f
6948	14.95	2026-02-03 06:07:17.537+00	t
6953	22.95	2026-02-03 06:07:32.654+00	t
6958	22.95	2026-02-03 06:07:47.825+00	t
6963	22.95	2026-02-03 06:08:02.995+00	t
6967	22.95	2026-02-03 06:08:15.133+00	t
6972	22.7	2026-02-03 06:08:30.301+00	t
6977	22.975	2026-02-03 06:08:45.47+00	t
6982	23.475	2026-02-03 06:09:00.64+00	t
6986	22.975	2026-02-03 06:09:12.776+00	t
6991	22.975	2026-02-03 06:09:27.946+00	t
6996	22.975	2026-02-03 06:09:43.116+00	t
7001	22.975	2026-02-03 06:09:58.287+00	t
7005	23.0	2026-02-03 06:10:10.422+00	t
7010	23.0	2026-02-03 06:10:25.59+00	t
7015	23.0	2026-02-03 06:10:40.763+00	t
7020	23.0	2026-02-03 06:10:55.935+00	t
7024	23.0	2026-02-03 06:11:08.07+00	t
7029	23.25	2026-02-03 06:11:23.143+00	t
5306	24.375	2026-02-02 08:20:52.319+00	f
5310	24.125	2026-02-02 08:21:04.453+00	f
5314	24.375	2026-02-02 08:21:16.589+00	f
5318	24.375	2026-02-02 08:21:28.724+00	f
5322	24.125	2026-02-02 08:21:40.861+00	f
5326	24.125	2026-02-02 08:21:52.997+00	f
5330	24.625	2026-02-02 08:22:05.134+00	f
5334	24.375	2026-02-02 08:22:17.269+00	f
5338	24.375	2026-02-02 08:22:29.404+00	f
5342	24.125	2026-02-02 08:22:41.541+00	f
5346	24.125	2026-02-02 08:22:53.677+00	f
5350	24.375	2026-02-02 08:23:05.814+00	f
5354	24.625	2026-02-02 08:23:17.949+00	f
5358	24.375	2026-02-02 08:23:30.085+00	f
5362	24.15	2026-02-02 08:23:42.221+00	f
5367	24.15	2026-02-02 08:23:57.371+00	f
5371	24.4	2026-02-02 08:24:09.462+00	f
5379	24.425	2026-02-02 08:29:18.713+00	t
5388	24.175	2026-02-02 08:29:45.966+00	t
5391	24.425	2026-02-02 08:29:55.068+00	t
5396	24.45	2026-02-02 08:30:10.237+00	t
5399	24.2	2026-02-02 08:30:19.339+00	t
5402	24.45	2026-02-02 08:30:28.441+00	t
5405	24.45	2026-02-02 08:30:37.546+00	t
5407	24.45	2026-02-02 08:30:43.569+00	t
5414	24.45	2026-02-02 08:31:04.767+00	t
5417	24.45	2026-02-02 08:31:13.825+00	t
5422	24.475	2026-02-02 08:31:28.976+00	t
5429	24.475	2026-02-02 08:31:50.221+00	t
5433	24.475	2026-02-02 08:32:02.362+00	t
5436	24.475	2026-02-02 08:32:11.468+00	t
5441	24.475	2026-02-02 08:32:26.623+00	t
5444	24.475	2026-02-02 08:32:35.686+00	t
5447	24.475	2026-02-02 08:32:44.746+00	t
5453	24.475	2026-02-02 08:33:02.958+00	t
5456	24.725	2026-02-02 08:33:12.063+00	t
5459	24.725	2026-02-02 08:33:21.168+00	t
5462	24.225	2026-02-02 08:33:30.274+00	t
5472	24.475	2026-02-02 08:34:00.612+00	t
5475	24.475	2026-02-02 08:34:09.688+00	t
5480	24.475	2026-02-02 08:34:24.87+00	t
5485	24.725	2026-02-02 08:34:40.045+00	t
5490	24.475	2026-02-02 08:34:55.221+00	t
5495	24.475	2026-02-02 08:35:10.396+00	t
5500	24.475	2026-02-02 08:35:25.572+00	t
5505	24.475	2026-02-02 08:35:40.703+00	t
5510	24.475	2026-02-02 08:35:55.879+00	t
5515	24.475	2026-02-02 08:36:11.054+00	t
5520	24.5	2026-02-02 08:36:26.23+00	t
5525	24.475	2026-02-02 08:36:41.408+00	t
5533	24.5	2026-02-02 08:37:05.603+00	t
5538	24.475	2026-02-02 08:37:20.686+00	t
5543	24.475	2026-02-02 08:37:35.725+00	t
5548	24.5	2026-02-02 08:37:50.858+00	t
5553	24.475	2026-02-02 08:38:06.001+00	t
5558	24.5	2026-02-02 08:38:21.18+00	t
5563	24.5	2026-02-02 08:38:36.283+00	t
5568	24.475	2026-02-02 08:38:51.35+00	t
5573	24.475	2026-02-02 08:39:06.408+00	t
5578	24.45	2026-02-02 08:39:21.467+00	t
5583	24.45	2026-02-02 08:39:36.702+00	t
5586	24.125	2026-02-02 08:47:27.187+00	t
5591	24.15	2026-02-02 08:47:42.248+00	t
5596	24.15	2026-02-02 08:47:55.594+00	t
5601	24.15	2026-02-02 08:48:07.999+00	t
5606	24.125	2026-02-02 08:48:12.593+00	t
5611	24.125	2026-02-02 08:48:23.846+00	t
5616	24.125	2026-02-02 08:48:42.851+00	t
5621	24.125	2026-02-02 08:48:54.96+00	t
5626	24.375	2026-02-02 08:49:18.26+00	t
5630	24.1	2026-02-02 08:58:52.793+00	t
5634	24.1	2026-02-02 08:59:12.93+00	t
5639	24.1	2026-02-02 08:59:40.617+00	t
5642	24.1	2026-02-02 08:59:49.774+00	t
5647	24.075	2026-02-02 09:00:04.889+00	t
5652	24.1	2026-02-02 09:00:30.895+00	t
5657	24.075	2026-02-02 09:00:49.659+00	t
5662	24.1	2026-02-02 09:00:56.335+00	t
5666	24.025	2026-02-02 09:19:14.92+00	t
5670	24.025	2026-02-02 09:19:26.991+00	t
5674	24.0	2026-02-02 09:19:41.261+00	t
5679	24.0	2026-02-02 09:19:45.91+00	t
5687	24.0	2026-02-02 09:20:02.007+00	t
5692	24.0	2026-02-02 09:20:17.143+00	t
5697	24.0	2026-02-02 09:20:32.308+00	t
5702	23.925	2026-02-02 09:29:38.363+00	f
5706	23.925	2026-02-02 09:29:57.578+00	f
5711	23.925	2026-02-02 09:30:18.718+00	f
5716	23.65	2026-02-02 09:33:11.515+00	f
5721	23.625	2026-02-02 09:33:41.463+00	f
5726	23.375	2026-02-02 09:34:15.016+00	f
5731	23.35	2026-02-02 09:34:27.266+00	f
5736	23.35	2026-02-02 09:34:37.683+00	f
5741	23.325	2026-02-02 09:34:45.906+00	f
5746	23.325	2026-02-02 09:34:50.245+00	f
5751	23.3	2026-02-02 09:35:03.681+00	f
5756	23.3	2026-02-02 09:35:18.808+00	f
5761	23.275	2026-02-02 09:35:33.982+00	f
5766	23.275	2026-02-02 09:35:49.169+00	f
5771	23.25	2026-02-02 09:36:26.39+00	f
5776	23.25	2026-02-02 09:36:34.537+00	f
5781	22.875	2026-02-02 09:41:19.58+00	f
5786	22.875	2026-02-02 09:41:37.822+00	f
5791	22.85	2026-02-02 09:41:50.838+00	f
5796	22.85	2026-02-02 09:42:05.103+00	f
5801	22.6	2026-02-02 09:42:23.313+00	f
5806	22.85	2026-02-02 09:42:38.436+00	f
5811	22.85	2026-02-02 09:42:53.561+00	f
5816	22.85	2026-02-02 09:43:12.862+00	f
5821	22.6	2026-02-02 09:43:26.847+00	f
5826	22.85	2026-02-02 09:43:48.456+00	f
5831	22.6	2026-02-02 09:43:57.095+00	f
5836	22.575	2026-02-02 09:44:12.269+00	f
5841	22.6	2026-02-02 09:44:27.395+00	f
5846	22.825	2026-02-02 09:44:42.57+00	f
6949	23.2	2026-02-03 06:07:20.568+00	t
6954	22.95	2026-02-03 06:07:35.689+00	t
6959	22.95	2026-02-03 06:07:50.858+00	t
6968	22.95	2026-02-03 06:08:18.166+00	t
6973	22.95	2026-02-03 06:08:33.336+00	t
6978	22.975	2026-02-03 06:08:48.504+00	t
6983	22.975	2026-02-03 06:09:03.674+00	t
6987	22.975	2026-02-03 06:09:15.809+00	t
6992	22.975	2026-02-03 06:09:30.98+00	t
6997	22.975	2026-02-03 06:09:46.15+00	t
7002	23.225	2026-02-03 06:10:01.32+00	t
7006	23.0	2026-02-03 06:10:13.456+00	t
7011	23.0	2026-02-03 06:10:28.626+00	t
7016	23.0	2026-02-03 06:10:43.797+00	t
7021	23.0	2026-02-03 06:10:58.968+00	t
7025	23.0	2026-02-03 06:11:11.055+00	t
7030	23.25	2026-02-03 06:11:26.177+00	t
7035	23.0	2026-02-03 06:11:41.3+00	t
7040	23.275	2026-02-03 06:11:56.468+00	t
7044	23.025	2026-02-03 06:12:08.61+00	t
7049	23.275	2026-02-03 06:12:23.785+00	t
5307	24.375	2026-02-02 08:20:55.353+00	f
5311	24.125	2026-02-02 08:21:07.488+00	f
5315	24.125	2026-02-02 08:21:19.623+00	f
5319	24.375	2026-02-02 08:21:31.758+00	f
5323	24.125	2026-02-02 08:21:43.894+00	f
5327	24.375	2026-02-02 08:21:56.032+00	f
5331	24.125	2026-02-02 08:22:08.167+00	f
5335	24.125	2026-02-02 08:22:20.303+00	f
5339	24.375	2026-02-02 08:22:32.439+00	f
5343	24.125	2026-02-02 08:22:44.575+00	f
5347	24.375	2026-02-02 08:22:56.711+00	f
5351	24.125	2026-02-02 08:23:08.847+00	f
5355	24.375	2026-02-02 08:23:20.983+00	f
5359	24.125	2026-02-02 08:23:33.233+00	f
5363	24.65	2026-02-02 08:23:45.732+00	f
5369	24.4	2026-02-02 08:24:03.44+00	f
5373	24.15	2026-02-02 08:24:15.527+00	f
5378	24.2	2026-02-02 08:29:15.669+00	t
5380	24.175	2026-02-02 08:29:21.726+00	t
5382	24.175	2026-02-02 08:29:27.761+00	t
5385	24.175	2026-02-02 08:29:36.864+00	t
5394	24.425	2026-02-02 08:30:04.17+00	t
5397	24.45	2026-02-02 08:30:13.27+00	t
5400	24.45	2026-02-02 08:30:22.373+00	t
5403	24.45	2026-02-02 08:30:31.475+00	t
5406	24.45	2026-02-02 08:30:40.583+00	t
5408	24.45	2026-02-02 08:30:46.603+00	t
5410	24.45	2026-02-02 08:30:52.626+00	t
5412	24.45	2026-02-02 08:30:58.696+00	t
5416	24.45	2026-02-02 08:31:10.789+00	t
5419	24.475	2026-02-02 08:31:19.894+00	t
5423	24.475	2026-02-02 08:31:32.011+00	t
5426	24.475	2026-02-02 08:31:41.117+00	t
5430	24.475	2026-02-02 08:31:53.257+00	t
5434	24.475	2026-02-02 08:32:05.397+00	t
5437	24.475	2026-02-02 08:32:14.503+00	t
5440	24.475	2026-02-02 08:32:23.616+00	t
5443	24.475	2026-02-02 08:32:32.649+00	t
5445	24.475	2026-02-02 08:32:38.674+00	t
5446	24.475	2026-02-02 08:32:41.71+00	t
5452	24.475	2026-02-02 08:32:59.923+00	t
5465	24.475	2026-02-02 08:33:39.38+00	t
5468	24.475	2026-02-02 08:33:48.485+00	t
5474	24.475	2026-02-02 08:34:06.653+00	t
5476	24.475	2026-02-02 08:34:12.725+00	t
5481	24.475	2026-02-02 08:34:27.904+00	t
5486	24.475	2026-02-02 08:34:43.079+00	t
5491	24.475	2026-02-02 08:34:58.256+00	t
5496	24.475	2026-02-02 08:35:13.432+00	t
5501	24.475	2026-02-02 08:35:28.607+00	t
5506	24.475	2026-02-02 08:35:43.737+00	t
5511	24.475	2026-02-02 08:35:58.913+00	t
5516	24.475	2026-02-02 08:36:14.09+00	t
5521	24.5	2026-02-02 08:36:29.266+00	t
5526	24.475	2026-02-02 08:36:44.396+00	t
5532	24.5	2026-02-02 08:37:02.567+00	t
5537	24.475	2026-02-02 08:37:17.647+00	t
5542	24.475	2026-02-02 08:37:32.736+00	t
5547	24.5	2026-02-02 08:37:47.87+00	t
5552	24.475	2026-02-02 08:38:02.963+00	t
5557	24.5	2026-02-02 08:38:18.13+00	t
5562	24.5	2026-02-02 08:38:33.233+00	t
5567	24.475	2026-02-02 08:38:48.372+00	t
5572	24.475	2026-02-02 08:39:03.397+00	t
5577	24.475	2026-02-02 08:39:18.491+00	t
5582	24.45	2026-02-02 08:39:33.655+00	t
5589	24.15	2026-02-02 08:47:38.116+00	t
5594	24.15	2026-02-02 08:47:49.463+00	t
5599	24.15	2026-02-02 08:48:05.806+00	t
5604	24.125	2026-02-02 08:48:10.438+00	t
5609	24.125	2026-02-02 08:48:17.71+00	t
5614	24.125	2026-02-02 08:48:36.714+00	t
5619	24.125	2026-02-02 08:48:48.808+00	t
5624	24.125	2026-02-02 08:49:03.201+00	t
5628	24.125	2026-02-02 08:49:26.54+00	t
5632	24.1	2026-02-02 08:59:08.573+00	t
5637	24.1	2026-02-02 08:59:21.481+00	t
5641	24.1	2026-02-02 08:59:46.686+00	t
5645	24.075	2026-02-02 08:59:58.824+00	t
5650	24.1	2026-02-02 09:00:13.989+00	t
5655	24.1	2026-02-02 09:00:43.696+00	t
5660	24.1	2026-02-02 09:00:53.185+00	t
5668	24.025	2026-02-02 09:19:21.86+00	t
5672	24.0	2026-02-02 09:19:34.094+00	t
5677	24.0	2026-02-02 09:19:43.675+00	t
5682	24.0	2026-02-02 09:19:49.32+00	t
5686	24.0	2026-02-02 09:19:58.968+00	t
5690	24.0	2026-02-02 09:20:11.076+00	t
5695	24.0	2026-02-02 09:20:26.241+00	t
5700	24.0	2026-02-02 09:20:44.649+00	t
5709	23.925	2026-02-02 09:30:12.716+00	f
5714	23.925	2026-02-02 09:30:24.187+00	f
5719	23.875	2026-02-02 09:33:26.105+00	f
5724	23.375	2026-02-02 09:34:14.687+00	f
5729	23.35	2026-02-02 09:34:23.128+00	f
5734	23.35	2026-02-02 09:34:35.571+00	f
5739	23.325	2026-02-02 09:34:41.883+00	f
5744	23.325	2026-02-02 09:34:50.095+00	f
5749	23.3	2026-02-02 09:34:57.659+00	f
5754	23.3	2026-02-02 09:35:12.786+00	f
5759	23.3	2026-02-02 09:35:27.913+00	f
5764	23.275	2026-02-02 09:35:43.087+00	f
5769	23.275	2026-02-02 09:36:03.036+00	f
5774	23.25	2026-02-02 09:36:28.794+00	f
5779	23.225	2026-02-02 09:37:23.048+00	f
5784	22.875	2026-02-02 09:41:35.64+00	f
5789	22.875	2026-02-02 09:41:43.859+00	f
5794	22.85	2026-02-02 09:41:59.034+00	f
5799	22.6	2026-02-02 09:42:18.289+00	f
5804	22.6	2026-02-02 09:42:32.367+00	f
5809	22.6	2026-02-02 09:42:47.555+00	f
5814	22.85	2026-02-02 09:43:08.747+00	f
5819	22.85	2026-02-02 09:43:21.276+00	f
5824	22.85	2026-02-02 09:43:35.951+00	f
5829	22.85	2026-02-02 09:43:52.342+00	f
5834	22.85	2026-02-02 09:44:07.651+00	f
5839	22.85	2026-02-02 09:44:21.326+00	f
5844	22.6	2026-02-02 09:44:36.5+00	f
5849	22.575	2026-02-02 09:44:52.707+00	f
6950	23.45	2026-02-03 06:07:23.554+00	t
6955	22.95	2026-02-03 06:07:38.723+00	t
6960	22.95	2026-02-03 06:07:53.893+00	t
6964	22.95	2026-02-03 06:08:06.029+00	t
6969	22.95	2026-02-03 06:08:21.2+00	t
6974	22.7	2026-02-03 06:08:36.369+00	t
6979	22.975	2026-02-03 06:08:51.538+00	t
6988	22.975	2026-02-03 06:09:18.844+00	t
6993	22.975	2026-02-03 06:09:34.013+00	t
6998	22.975	2026-02-03 06:09:49.184+00	t
7003	23.0	2026-02-03 06:10:04.354+00	t
7007	23.0	2026-02-03 06:10:16.49+00	t
7012	23.25	2026-02-03 06:10:31.661+00	t
7017	23.0	2026-02-03 06:10:46.83+00	t
7022	23.0	2026-02-03 06:11:02.002+00	t
7026	23.25	2026-02-03 06:11:14.089+00	t
7031	23.25	2026-02-03 06:11:29.21+00	t
5308	24.125	2026-02-02 08:20:58.386+00	f
5312	24.125	2026-02-02 08:21:10.522+00	f
5316	24.375	2026-02-02 08:21:22.657+00	f
5320	24.375	2026-02-02 08:21:34.793+00	f
5324	24.125	2026-02-02 08:21:46.929+00	f
5328	24.375	2026-02-02 08:21:59.065+00	f
5332	24.375	2026-02-02 08:22:11.201+00	f
5336	24.375	2026-02-02 08:22:23.336+00	f
5340	24.125	2026-02-02 08:22:35.473+00	f
5344	24.125	2026-02-02 08:22:47.609+00	f
5348	24.625	2026-02-02 08:22:59.747+00	f
5352	24.375	2026-02-02 08:23:11.881+00	f
5356	24.375	2026-02-02 08:23:24.016+00	f
5360	24.125	2026-02-02 08:23:36.152+00	f
5364	24.65	2026-02-02 08:23:48.288+00	f
5368	24.15	2026-02-02 08:24:00.405+00	f
5372	24.15	2026-02-02 08:24:12.493+00	f
5376	24.7	2026-02-02 08:29:09.602+00	t
5384	24.175	2026-02-02 08:29:33.829+00	t
5387	24.425	2026-02-02 08:29:42.931+00	t
5390	24.425	2026-02-02 08:29:52.034+00	t
5393	24.425	2026-02-02 08:30:01.135+00	t
5395	24.425	2026-02-02 08:30:07.203+00	t
5409	24.45	2026-02-02 08:30:49.639+00	t
5411	24.45	2026-02-02 08:30:55.661+00	t
5421	24.475	2026-02-02 08:31:25.941+00	t
5425	24.475	2026-02-02 08:31:38.081+00	t
5428	24.475	2026-02-02 08:31:47.186+00	t
5432	24.475	2026-02-02 08:31:59.328+00	t
5435	24.475	2026-02-02 08:32:08.433+00	t
5438	24.475	2026-02-02 08:32:17.54+00	t
5439	24.475	2026-02-02 08:32:20.574+00	t
5442	24.475	2026-02-02 08:32:29.66+00	t
5450	24.475	2026-02-02 08:32:53.854+00	t
5455	24.725	2026-02-02 08:33:09.029+00	t
5458	24.725	2026-02-02 08:33:18.134+00	t
5461	24.475	2026-02-02 08:33:27.24+00	t
5464	24.475	2026-02-02 08:33:36.344+00	t
5467	24.725	2026-02-02 08:33:45.45+00	t
5470	24.475	2026-02-02 08:33:54.555+00	t
5473	24.475	2026-02-02 08:34:03.617+00	t
5477	24.475	2026-02-02 08:34:15.762+00	t
5479	24.475	2026-02-02 08:34:21.834+00	t
5482	24.75	2026-02-02 08:34:30.94+00	t
5484	24.475	2026-02-02 08:34:37.01+00	t
5487	24.475	2026-02-02 08:34:46.114+00	t
5489	24.475	2026-02-02 08:34:52.185+00	t
5492	24.475	2026-02-02 08:35:01.29+00	t
5494	24.475	2026-02-02 08:35:07.362+00	t
5497	24.475	2026-02-02 08:35:16.467+00	t
5499	24.475	2026-02-02 08:35:22.537+00	t
5502	24.5	2026-02-02 08:35:31.643+00	t
5504	24.475	2026-02-02 08:35:37.667+00	t
5507	24.475	2026-02-02 08:35:46.772+00	t
5509	24.475	2026-02-02 08:35:52.843+00	t
5512	24.475	2026-02-02 08:36:01.948+00	t
5514	24.475	2026-02-02 08:36:08.018+00	t
5517	24.475	2026-02-02 08:36:17.124+00	t
5519	24.475	2026-02-02 08:36:23.194+00	t
5522	24.5	2026-02-02 08:36:32.301+00	t
5524	24.5	2026-02-02 08:36:38.373+00	t
5527	24.475	2026-02-02 08:36:47.433+00	t
5529	24.475	2026-02-02 08:36:53.508+00	t
5531	24.475	2026-02-02 08:36:59.529+00	t
5534	24.5	2026-02-02 08:37:08.589+00	t
5536	24.5	2026-02-02 08:37:14.66+00	t
5539	24.475	2026-02-02 08:37:23.672+00	t
5541	24.475	2026-02-02 08:37:29.698+00	t
5544	24.475	2026-02-02 08:37:38.761+00	t
5546	24.5	2026-02-02 08:37:44.833+00	t
5549	24.5	2026-02-02 08:37:53.898+00	t
5551	24.5	2026-02-02 08:37:59.925+00	t
5554	24.5	2026-02-02 08:38:09.051+00	t
5556	24.5	2026-02-02 08:38:15.079+00	t
5559	24.5	2026-02-02 08:38:24.158+00	t
5561	24.5	2026-02-02 08:38:30.257+00	t
5564	24.5	2026-02-02 08:38:39.332+00	t
5566	24.475	2026-02-02 08:38:45.323+00	t
5569	24.475	2026-02-02 08:38:54.361+00	t
5571	24.475	2026-02-02 08:39:00.385+00	t
5574	24.475	2026-02-02 08:39:09.456+00	t
5576	24.475	2026-02-02 08:39:15.444+00	t
5579	24.45	2026-02-02 08:39:24.515+00	t
5581	24.45	2026-02-02 08:39:30.609+00	t
5584	24.125	2026-02-02 08:47:01.739+00	t
5585	24.125	2026-02-02 08:47:25.115+00	t
5588	24.15	2026-02-02 08:47:36.248+00	t
5590	24.15	2026-02-02 08:47:40.183+00	t
5593	24.15	2026-02-02 08:47:44.407+00	t
5595	24.15	2026-02-02 08:47:53.532+00	t
5598	24.15	2026-02-02 08:48:03.471+00	t
5600	24.15	2026-02-02 08:48:05.891+00	t
5603	24.15	2026-02-02 08:48:10.315+00	t
5605	24.125	2026-02-02 08:48:10.517+00	t
5608	24.125	2026-02-02 08:48:16.534+00	t
5610	24.125	2026-02-02 08:48:20.757+00	t
5613	24.125	2026-02-02 08:48:32.052+00	t
5615	24.125	2026-02-02 08:48:38.785+00	t
5618	24.125	2026-02-02 08:48:46.751+00	t
5620	24.125	2026-02-02 08:48:52.887+00	t
5623	24.125	2026-02-02 08:49:00.154+00	t
5625	24.125	2026-02-02 08:49:06.213+00	t
5627	24.125	2026-02-02 08:49:22.442+00	t
5629	24.125	2026-02-02 08:49:27.4+00	t
5631	24.1	2026-02-02 08:59:07.513+00	t
5633	24.1	2026-02-02 08:59:08.852+00	t
5636	24.1	2026-02-02 08:59:21.207+00	t
5638	24.1	2026-02-02 08:59:23.574+00	t
5640	24.1	2026-02-02 08:59:44.585+00	t
5644	24.075	2026-02-02 08:59:55.791+00	t
5646	24.075	2026-02-02 09:00:01.856+00	t
5649	24.1	2026-02-02 09:00:10.956+00	t
5651	24.1	2026-02-02 09:00:27.033+00	t
5654	24.1	2026-02-02 09:00:31.235+00	t
5656	24.1	2026-02-02 09:00:45.761+00	t
5659	24.1	2026-02-02 09:00:53.101+00	t
5661	24.1	2026-02-02 09:00:55.26+00	t
5664	24.025	2026-02-02 09:18:48.248+00	t
5665	24.025	2026-02-02 09:19:10.993+00	t
5667	24.025	2026-02-02 09:19:19.961+00	t
5669	24.025	2026-02-02 09:19:24.933+00	t
5671	24.0	2026-02-02 09:19:29.042+00	t
5673	24.0	2026-02-02 09:19:39.16+00	t
5676	24.0	2026-02-02 09:19:43.407+00	t
5678	24.0	2026-02-02 09:19:45.831+00	t
5681	24.0	2026-02-02 09:19:49.24+00	t
5683	24.0	2026-02-02 09:19:49.918+00	t
5685	24.0	2026-02-02 09:19:57.991+00	t
5689	24.0	2026-02-02 09:20:08.044+00	t
5691	24.0	2026-02-02 09:20:14.109+00	t
5694	24.0	2026-02-02 09:20:23.208+00	t
5696	24.0	2026-02-02 09:20:29.274+00	t
5699	24.0	2026-02-02 09:20:40.385+00	t
5701	24.0	2026-02-02 09:20:46.893+00	t
5704	23.925	2026-02-02 09:29:44.431+00	f
5705	23.925	2026-02-02 09:29:49.938+00	f
5708	23.925	2026-02-02 09:30:07.667+00	f
5713	23.925	2026-02-02 09:30:24.081+00	f
5718	23.625	2026-02-02 09:33:17.586+00	f
5723	23.625	2026-02-02 09:34:09.641+00	f
5728	23.35	2026-02-02 09:34:19.014+00	f
5733	23.35	2026-02-02 09:34:35.508+00	f
5738	23.325	2026-02-02 09:34:41.82+00	f
5743	23.325	2026-02-02 09:34:48.03+00	f
5748	23.3	2026-02-02 09:34:54.623+00	f
5753	23.3	2026-02-02 09:35:09.75+00	f
5758	23.3	2026-02-02 09:35:24.878+00	f
5763	23.275	2026-02-02 09:35:40.053+00	f
5768	23.275	2026-02-02 09:35:55.18+00	f
5773	23.25	2026-02-02 09:36:28.721+00	f
5778	23.25	2026-02-02 09:36:44.962+00	f
5783	22.875	2026-02-02 09:41:33.879+00	f
5788	22.625	2026-02-02 09:41:40.825+00	f
5793	22.85	2026-02-02 09:41:56+00	f
5798	22.6	2026-02-02 09:42:18.213+00	f
5803	22.85	2026-02-02 09:42:29.382+00	f
5808	22.6	2026-02-02 09:42:45.48+00	f
5813	22.85	2026-02-02 09:43:08.672+00	f
5818	22.6	2026-02-02 09:43:21.209+00	f
5823	22.85	2026-02-02 09:43:32.916+00	f
5828	22.6	2026-02-02 09:43:52.267+00	f
5833	22.6	2026-02-02 09:44:07.373+00	f
5838	22.6	2026-02-02 09:44:18.291+00	f
5843	22.6	2026-02-02 09:44:33.465+00	f
5848	22.575	2026-02-02 09:44:48.64+00	f
6951	22.95	2026-02-03 06:07:26.587+00	t
6956	22.95	2026-02-03 06:07:41.757+00	t
6961	22.7	2026-02-03 06:07:56.927+00	t
6965	22.95	2026-02-03 06:08:09.063+00	t
6970	23.2	2026-02-03 06:08:24.233+00	t
6975	22.95	2026-02-03 06:08:39.403+00	t
6980	22.975	2026-02-03 06:08:54.572+00	t
6984	22.975	2026-02-03 06:09:06.709+00	t
6989	22.975	2026-02-03 06:09:21.879+00	t
6994	22.975	2026-02-03 06:09:37.049+00	t
6999	22.975	2026-02-03 06:09:52.219+00	t
7008	22.725	2026-02-03 06:10:19.523+00	t
7013	23.0	2026-02-03 06:10:34.695+00	t
7018	23.0	2026-02-03 06:10:49.866+00	t
7027	23.0	2026-02-03 06:11:17.122+00	t
7032	23.25	2026-02-03 06:11:32.245+00	t
7037	23.0	2026-02-03 06:11:47.368+00	t
7042	23.275	2026-02-03 06:12:02.537+00	t
7046	23.025	2026-02-03 06:12:14.679+00	t
7051	23.275	2026-02-03 06:12:29.855+00	t
7056	23.275	2026-02-03 06:12:45.03+00	t
7063	23.275	2026-02-03 06:13:06.274+00	t
7068	23.3	2026-02-03 06:13:21.45+00	t
7073	23.55	2026-02-03 06:13:36.577+00	t
7078	23.3	2026-02-03 06:13:51.752+00	t
7087	23.55	2026-02-03 06:14:19.021+00	t
7092	23.3	2026-02-03 06:14:34.147+00	t
7097	23.3	2026-02-03 06:14:49.275+00	t
7102	23.325	2026-02-03 06:15:04.403+00	t
7106	23.325	2026-02-03 06:15:16.543+00	t
7111	23.325	2026-02-03 06:15:31.718+00	t
7116	23.325	2026-02-03 06:15:46.893+00	t
7121	23.575	2026-02-03 06:16:02.069+00	t
7125	23.575	2026-02-03 06:16:14.207+00	t
7130	23.325	2026-02-03 06:16:29.382+00	t
7135	23.325	2026-02-03 06:16:44.575+00	t
7140	23.35	2026-02-03 06:16:59.732+00	t
7144	23.35	2026-02-03 06:17:11.87+00	t
7149	23.35	2026-02-03 06:17:27.046+00	t
7154	23.35	2026-02-03 06:17:42.221+00	t
7159	23.85	2026-02-03 06:17:57.396+00	t
7163	23.35	2026-02-03 06:18:09.536+00	t
7168	23.85	2026-02-03 06:18:24.71+00	t
7173	23.35	2026-02-03 06:18:39.885+00	t
7178	23.35	2026-02-03 06:18:55.059+00	t
7182	23.35	2026-02-03 06:19:07.2+00	t
7187	23.35	2026-02-03 06:19:22.329+00	t
7192	23.85	2026-02-03 06:19:37.503+00	t
7197	23.625	2026-02-03 06:19:52.678+00	t
7206	23.875	2026-02-03 06:20:19.993+00	t
7211	23.625	2026-02-03 06:20:35.167+00	t
7216	23.375	2026-02-03 06:20:50.342+00	t
7221	23.375	2026-02-03 06:21:05.517+00	t
7225	23.375	2026-02-03 06:21:17.657+00	t
7230	23.375	2026-02-03 06:21:32.831+00	t
7235	23.375	2026-02-03 06:21:48.006+00	t
7240	23.375	2026-02-03 06:22:03.181+00	t
7244	23.375	2026-02-03 06:22:15.321+00	t
7249	23.375	2026-02-03 06:22:30.497+00	t
7254	23.375	2026-02-03 06:22:45.673+00	t
7259	23.375	2026-02-03 06:23:00.847+00	t
7263	23.875	2026-02-03 06:23:12.987+00	t
7266	23.4	2026-02-03 06:23:22.093+00	t
7271	23.375	2026-02-03 06:23:37.268+00	t
7276	23.375	2026-02-03 06:23:52.444+00	t
7285	23.375	2026-02-03 06:24:19.759+00	t
7290	23.375	2026-02-03 06:24:34.932+00	t
7295	23.375	2026-02-03 06:24:50.107+00	t
7300	23.4	2026-02-03 06:25:05.282+00	t
7304	23.4	2026-02-03 06:25:17.422+00	t
7309	23.4	2026-02-03 06:25:32.597+00	t
7314	23.4	2026-02-03 06:25:47.771+00	t
7319	23.4	2026-02-03 06:26:02.946+00	t
7323	23.9	2026-02-03 06:26:15.086+00	t
7328	23.9	2026-02-03 06:26:30.261+00	t
7333	23.4	2026-02-03 06:26:45.436+00	t
7338	23.4	2026-02-03 06:27:00.611+00	t
7342	23.4	2026-02-03 06:27:12.75+00	t
7347	23.4	2026-02-03 06:27:27.926+00	t
7352	23.4	2026-02-03 06:27:43.1+00	t
7357	23.9	2026-02-03 06:27:58.276+00	t
7361	23.4	2026-02-03 06:28:10.414+00	t
7366	23.675	2026-02-03 06:28:25.59+00	t
7371	23.4	2026-02-03 06:28:40.765+00	t
7376	23.4	2026-02-03 06:28:55.94+00	t
7385	23.9	2026-02-03 06:29:23.254+00	t
7390	23.4	2026-02-03 06:29:38.429+00	t
7395	23.65	2026-02-03 06:29:53.604+00	t
7404	23.4	2026-02-03 06:30:20.918+00	t
7409	23.4	2026-02-03 06:30:36.093+00	t
7414	23.4	2026-02-03 06:30:51.268+00	t
7419	23.65	2026-02-03 06:31:06.444+00	t
7423	23.4	2026-02-03 06:31:18.583+00	t
7426	23.4	2026-02-03 06:31:27.688+00	t
7428	23.65	2026-02-03 06:31:33.758+00	t
7431	23.65	2026-02-03 06:31:42.863+00	t
7433	23.65	2026-02-03 06:31:48.932+00	t
7436	23.65	2026-02-03 06:31:58.038+00	t
7438	23.4	2026-02-03 06:32:04.108+00	t
7440	23.65	2026-02-03 06:32:10.177+00	t
7442	23.4	2026-02-03 06:32:16.247+00	t
7445	23.65	2026-02-03 06:32:25.352+00	t
7447	23.4	2026-02-03 06:32:31.423+00	t
7450	23.4	2026-02-03 06:32:40.528+00	t
7452	23.9	2026-02-03 06:32:46.597+00	t
7455	23.65	2026-02-03 06:32:55.703+00	t
7457	23.9	2026-02-03 06:33:01.772+00	t
5710	23.925	2026-02-02 09:30:14.798+00	f
5715	23.9	2026-02-02 09:33:08.48+00	f
5720	23.375	2026-02-02 09:33:40.182+00	f
5725	23.625	2026-02-02 09:34:14.749+00	f
5730	23.35	2026-02-02 09:34:23.193+00	f
5735	23.6	2026-02-02 09:34:35.633+00	f
5740	23.325	2026-02-02 09:34:41.945+00	f
5745	23.325	2026-02-02 09:34:50.163+00	f
5750	23.3	2026-02-02 09:35:00.646+00	f
5755	23.3	2026-02-02 09:35:15.821+00	f
5760	23.275	2026-02-02 09:35:30.948+00	f
5765	23.275	2026-02-02 09:35:46.122+00	f
5770	23.25	2026-02-02 09:36:13.343+00	f
5775	23.25	2026-02-02 09:36:31.551+00	f
5780	23.225	2026-02-02 09:37:26.083+00	f
5785	22.875	2026-02-02 09:41:35.904+00	f
5790	22.85	2026-02-02 09:41:46.894+00	f
5795	22.85	2026-02-02 09:42:02.069+00	f
5800	22.85	2026-02-02 09:42:20.278+00	f
5805	22.6	2026-02-02 09:42:35.402+00	f
5810	22.6	2026-02-02 09:42:50.526+00	f
5815	22.85	2026-02-02 09:43:10.804+00	f
5820	22.85	2026-02-02 09:43:23.812+00	f
5825	22.6	2026-02-02 09:43:38.985+00	f
5830	22.85	2026-02-02 09:43:54.401+00	f
5835	22.6	2026-02-02 09:44:09.912+00	f
5840	22.6	2026-02-02 09:44:24.36+00	f
5845	22.85	2026-02-02 09:44:39.535+00	f
5850	22.575	2026-02-02 09:44:54.791+00	f
5851	22.825	2026-02-02 09:44:57.745+00	f
5852	22.575	2026-02-02 09:45:00.78+00	f
5853	22.825	2026-02-02 09:45:03.815+00	f
5854	22.575	2026-02-02 09:45:06.851+00	f
5855	22.825	2026-02-02 09:45:09.887+00	f
5856	22.825	2026-02-02 09:45:16.207+00	f
5857	22.575	2026-02-02 09:45:16.435+00	f
5858	22.575	2026-02-02 09:45:18.944+00	f
5859	22.825	2026-02-02 09:45:21.98+00	f
5860	22.575	2026-02-02 09:45:25.014+00	f
5861	22.575	2026-02-02 09:45:28.049+00	f
5862	22.575	2026-02-02 09:45:31.084+00	f
5863	22.575	2026-02-02 09:45:34.12+00	f
5864	22.575	2026-02-02 09:45:37.972+00	f
5865	22.575	2026-02-02 09:45:40.14+00	f
5866	22.575	2026-02-02 09:45:43.175+00	f
5867	22.575	2026-02-02 09:45:46.209+00	f
5868	22.825	2026-02-02 09:45:49.245+00	f
5869	22.575	2026-02-02 09:45:52.232+00	f
5870	22.575	2026-02-02 09:45:56.294+00	f
5871	22.575	2026-02-02 09:45:58.3+00	f
5872	22.825	2026-02-02 09:46:01.336+00	f
5873	22.575	2026-02-02 09:46:04.322+00	f
5874	22.575	2026-02-02 09:46:07.358+00	f
5875	22.575	2026-02-02 09:46:10.392+00	f
5876	22.575	2026-02-02 09:46:13.428+00	f
5877	22.575	2026-02-02 09:46:16.463+00	f
5878	22.575	2026-02-02 09:46:19.497+00	f
5879	22.575	2026-02-02 09:46:22.532+00	f
5880	22.575	2026-02-02 09:46:25.567+00	f
5881	22.575	2026-02-02 09:46:28.602+00	f
5882	22.575	2026-02-02 09:46:31.649+00	f
5883	22.575	2026-02-02 09:46:34.673+00	f
5884	22.575	2026-02-02 09:46:37.708+00	f
5885	22.575	2026-02-02 09:46:40.695+00	f
5886	22.575	2026-02-02 09:46:43.731+00	f
5887	22.575	2026-02-02 09:46:46.777+00	f
5888	22.575	2026-02-02 09:46:49.824+00	f
5889	22.575	2026-02-02 09:46:52.87+00	f
5890	22.575	2026-02-02 09:46:55.918+00	f
5891	22.825	2026-02-02 09:46:58.965+00	f
5892	22.575	2026-02-02 09:47:02.011+00	f
5893	22.575	2026-02-02 09:47:05.057+00	f
5894	22.575	2026-02-02 09:47:08.103+00	f
5895	22.575	2026-02-02 09:47:14.007+00	f
5896	22.825	2026-02-02 09:47:14.255+00	f
5897	22.575	2026-02-02 09:47:17.241+00	f
5898	22.575	2026-02-02 09:47:20.288+00	f
5899	22.575	2026-02-02 09:47:23.335+00	f
5900	22.575	2026-02-02 09:47:26.382+00	f
5901	22.575	2026-02-02 09:47:29.427+00	f
5902	22.575	2026-02-02 09:47:32.473+00	f
5903	22.575	2026-02-02 09:47:35.519+00	f
5904	22.575	2026-02-02 09:47:39.368+00	f
5905	22.575	2026-02-02 09:47:41.611+00	f
5906	22.575	2026-02-02 09:47:44.657+00	f
5907	22.575	2026-02-02 09:47:47.879+00	f
5908	22.575	2026-02-02 09:47:50.75+00	f
5909	22.575	2026-02-02 09:47:53.797+00	f
5910	22.575	2026-02-02 09:47:56.844+00	f
5911	22.575	2026-02-02 09:47:59.89+00	f
5912	22.575	2026-02-02 09:48:02.936+00	f
5913	22.575	2026-02-02 09:48:05.982+00	f
5914	22.575	2026-02-02 09:48:09.027+00	f
5915	22.575	2026-02-02 09:48:12.073+00	f
5916	22.575	2026-02-02 09:48:15.12+00	f
5917	22.575	2026-02-02 09:48:18.166+00	f
5918	22.575	2026-02-02 09:48:21.213+00	f
5919	22.575	2026-02-02 09:48:24.259+00	f
5920	22.575	2026-02-02 09:48:27.306+00	f
5921	22.575	2026-02-02 09:48:30.353+00	f
5922	22.575	2026-02-02 09:48:33.399+00	f
5923	22.575	2026-02-02 09:48:36.445+00	f
5924	22.575	2026-02-02 09:48:39.49+00	f
5925	22.575	2026-02-02 09:48:42.536+00	f
5926	22.825	2026-02-02 09:48:45.583+00	f
5927	22.575	2026-02-02 09:48:48.629+00	f
5928	22.825	2026-02-02 09:48:51.676+00	f
5929	22.575	2026-02-02 09:48:54.723+00	f
5930	22.575	2026-02-02 09:48:57.77+00	f
5931	22.575	2026-02-02 09:49:00.815+00	f
5932	22.575	2026-02-02 09:49:03.861+00	f
5933	22.575	2026-02-02 09:49:06.907+00	f
5934	22.575	2026-02-02 09:49:09.952+00	f
5935	22.575	2026-02-02 09:49:12.999+00	f
5936	22.575	2026-02-02 09:49:16.045+00	f
5937	22.575	2026-02-02 09:49:19.091+00	f
5938	22.575	2026-02-02 09:49:22.138+00	f
5939	22.575	2026-02-02 09:49:25.185+00	f
5940	22.575	2026-02-02 09:49:28.232+00	f
5941	22.575	2026-02-02 09:49:31.278+00	f
5942	22.575	2026-02-02 09:49:34.323+00	f
5943	22.575	2026-02-02 09:49:37.368+00	f
5944	22.575	2026-02-02 09:49:40.413+00	f
5945	22.575	2026-02-02 09:49:43.458+00	f
5946	22.575	2026-02-02 09:49:47.725+00	f
5947	22.575	2026-02-02 09:49:49.548+00	f
5948	22.575	2026-02-02 09:49:52.594+00	f
5949	22.575	2026-02-02 09:49:55.641+00	f
5950	22.575	2026-02-02 09:50:08.005+00	f
5951	22.575	2026-02-02 09:50:11.039+00	f
5952	22.575	2026-02-02 09:50:14.07+00	f
5953	22.575	2026-02-02 09:50:17.103+00	f
5954	22.575	2026-02-02 09:50:20.143+00	f
5955	22.575	2026-02-02 09:50:23.167+00	f
5956	22.575	2026-02-02 09:50:26.159+00	f
5957	22.575	2026-02-02 09:50:29.203+00	f
5958	22.575	2026-02-02 09:50:32.245+00	f
5963	22.575	2026-02-02 09:50:49.103+00	f
5968	22.575	2026-02-02 09:51:02.675+00	f
5973	22.575	2026-02-02 09:51:17.889+00	f
5978	22.6	2026-02-02 09:51:33.103+00	f
5983	22.6	2026-02-02 09:51:48.318+00	f
5988	22.6	2026-02-02 09:52:03.608+00	f
5993	22.6	2026-02-02 09:52:18.763+00	f
5998	22.625	2026-02-02 09:52:34.191+00	f
6003	22.875	2026-02-02 09:52:53.297+00	f
6008	22.625	2026-02-02 09:53:07.47+00	f
6013	22.65	2026-02-02 09:53:22.69+00	f
6018	22.9	2026-02-02 09:53:37.909+00	f
6023	22.9	2026-02-02 09:53:53.133+00	f
6028	22.925	2026-02-02 09:54:08.355+00	f
6033	22.9	2026-02-02 09:54:23.574+00	f
6038	22.925	2026-02-02 09:54:38.796+00	f
6043	22.925	2026-02-02 09:54:54.85+00	f
6048	22.95	2026-02-02 09:55:13.533+00	f
6053	22.95	2026-02-02 09:55:24.462+00	f
6058	22.95	2026-02-02 09:55:39.683+00	f
6063	22.975	2026-02-02 09:55:54.902+00	f
6068	22.975	2026-02-02 09:56:10.127+00	f
6073	22.975	2026-02-02 09:56:25.347+00	f
6078	22.975	2026-02-02 09:56:40.568+00	f
6083	22.975	2026-02-02 09:56:55.79+00	f
6088	23.225	2026-02-02 09:57:11.009+00	f
6093	23.0	2026-02-02 09:57:26.232+00	f
6098	23.0	2026-02-02 09:57:41.455+00	f
6103	23.0	2026-02-02 09:57:56.674+00	f
6108	23.025	2026-02-02 09:58:11.893+00	f
6113	23.025	2026-02-02 09:58:27.117+00	f
6118	23.025	2026-02-02 09:58:42.336+00	f
6123	23.025	2026-02-02 09:58:57.555+00	f
6128	23.025	2026-02-02 09:59:12.779+00	f
6133	23.025	2026-02-02 09:59:27.998+00	f
6138	23.05	2026-02-02 09:59:43.222+00	f
6143	23.05	2026-02-02 09:59:58.443+00	f
6148	23.05	2026-02-02 10:00:13.662+00	f
6153	23.05	2026-02-02 10:00:28.887+00	f
6158	23.05	2026-02-02 10:00:44.107+00	f
6163	23.05	2026-02-02 10:00:59.329+00	f
6168	23.075	2026-02-02 10:01:20.637+00	f
6173	23.05	2026-02-02 10:01:32.818+00	f
6178	23.075	2026-02-02 10:01:48.041+00	f
6183	23.075	2026-02-02 10:02:03.264+00	f
6188	23.325	2026-02-02 10:02:18.484+00	f
6193	23.075	2026-02-02 10:02:33.705+00	f
6198	23.325	2026-02-02 10:02:48.929+00	f
6203	23.075	2026-02-02 10:03:04.15+00	f
6208	23.1	2026-02-02 10:03:22.736+00	f
6213	23.35	2026-02-02 10:03:34.59+00	f
6218	23.35	2026-02-02 10:03:49.815+00	f
6223	23.35	2026-02-02 10:04:06.637+00	f
6228	23.125	2026-02-02 10:04:20.255+00	f
6233	23.1	2026-02-02 10:04:35.48+00	f
6238	23.35	2026-02-02 10:04:50.7+00	f
6242	23.1	2026-02-02 10:05:06.755+00	f
6247	23.1	2026-02-02 10:05:21.881+00	f
6252	23.1	2026-02-02 10:05:37.046+00	f
6255	23.075	2026-02-02 10:05:47.843+00	f
6260	23.075	2026-02-02 10:06:01.267+00	f
6265	23.075	2026-02-02 10:06:16.437+00	f
6270	23.075	2026-02-02 10:06:31.608+00	f
6275	23.05	2026-02-02 10:06:46.785+00	f
6280	23.05	2026-02-02 10:07:01.96+00	f
6285	23.025	2026-02-02 10:07:17.134+00	f
6290	23.025	2026-02-02 10:07:32.985+00	f
6295	23.025	2026-02-02 10:07:47.47+00	f
6300	23.025	2026-02-02 10:08:02.639+00	f
6305	23.025	2026-02-02 10:08:17.807+00	f
6310	23.025	2026-02-02 10:08:32.978+00	f
6315	23.05	2026-02-02 10:08:48.683+00	f
6320	23.05	2026-02-02 10:09:03.444+00	f
6325	23.05	2026-02-02 10:09:18.486+00	f
6330	23.05	2026-02-02 10:09:33.656+00	f
6335	23.05	2026-02-02 10:09:49.276+00	f
6340	23.075	2026-02-02 10:10:03.995+00	f
6345	23.075	2026-02-02 10:10:19.166+00	f
6350	23.075	2026-02-02 10:10:34.643+00	f
6355	23.35	2026-02-02 10:10:49.506+00	f
6359	23.1	2026-02-02 10:11:01.64+00	f
6364	23.35	2026-02-02 10:11:16.81+00	f
6369	23.35	2026-02-02 10:11:31.979+00	f
6374	23.35	2026-02-02 10:11:47.151+00	f
6379	23.1	2026-02-02 10:12:02.32+00	f
6384	23.1	2026-02-02 10:12:17.491+00	f
6389	23.125	2026-02-02 10:12:32.662+00	f
6394	23.375	2026-02-02 10:12:47.832+00	f
6403	23.375	2026-02-02 10:13:15.129+00	f
6408	23.125	2026-02-02 10:13:30.349+00	f
6413	23.125	2026-02-02 10:13:45.575+00	f
6417	23.125	2026-02-02 10:14:03.771+00	f
6422	23.375	2026-02-02 10:14:18.876+00	f
6427	23.125	2026-02-02 10:14:34.047+00	f
6432	23.1	2026-02-02 10:14:49.217+00	f
6437	23.1	2026-02-02 10:15:04.385+00	f
6442	23.1	2026-02-02 10:15:19.549+00	f
6447	23.075	2026-02-02 10:15:34.715+00	f
6452	23.075	2026-02-02 10:15:49.881+00	f
6457	23.125	2026-02-02 10:17:51.242+00	f
6465	23.375	2026-02-02 10:18:15.456+00	f
6470	23.625	2026-02-02 10:18:30.631+00	f
6475	23.125	2026-02-02 10:18:45.805+00	f
6480	23.125	2026-02-02 10:19:00.98+00	f
6485	23.1	2026-02-02 10:19:16.156+00	f
6490	23.1	2026-02-02 10:19:31.329+00	f
6495	23.1	2026-02-02 10:19:46.505+00	f
6952	22.95	2026-02-03 06:07:29.621+00	t
6957	22.95	2026-02-03 06:07:44.79+00	t
6962	23.2	2026-02-03 06:07:59.962+00	t
6966	22.95	2026-02-03 06:08:12.098+00	t
6971	23.45	2026-02-03 06:08:27.267+00	t
6976	22.725	2026-02-03 06:08:42.436+00	t
6981	22.975	2026-02-03 06:08:57.605+00	t
6985	22.975	2026-02-03 06:09:09.742+00	t
6990	22.975	2026-02-03 06:09:24.912+00	t
6995	22.975	2026-02-03 06:09:40.083+00	t
7000	23.225	2026-02-03 06:09:55.253+00	t
7004	23.0	2026-02-03 06:10:07.387+00	t
7009	22.975	2026-02-03 06:10:22.557+00	t
7014	22.75	2026-02-03 06:10:37.73+00	t
7019	23.0	2026-02-03 06:10:52.9+00	t
7023	23.25	2026-02-03 06:11:05.035+00	t
7028	23.0	2026-02-03 06:11:20.158+00	t
7033	23.25	2026-02-03 06:11:35.28+00	t
7038	23.0	2026-02-03 06:11:50.401+00	t
7047	23.275	2026-02-03 06:12:17.714+00	t
7052	23.275	2026-02-03 06:12:32.89+00	t
7057	23.275	2026-02-03 06:12:48.065+00	t
7060	23.275	2026-02-03 06:12:57.171+00	t
7064	23.275	2026-02-03 06:13:09.31+00	t
7069	23.3	2026-02-03 06:13:24.485+00	t
7074	23.3	2026-02-03 06:13:39.611+00	t
7079	24.3	2026-02-03 06:13:54.787+00	t
7083	24.3	2026-02-03 06:14:06.93+00	t
5959	22.575	2026-02-02 09:50:35.288+00	f
5964	22.575	2026-02-02 09:50:51.164+00	f
5969	22.575	2026-02-02 09:51:05.718+00	f
5974	22.575	2026-02-02 09:51:20.931+00	f
5979	22.6	2026-02-02 09:51:36.146+00	f
5984	22.6	2026-02-02 09:51:51.362+00	f
5989	22.6	2026-02-02 09:52:06.586+00	f
5994	22.85	2026-02-02 09:52:21.806+00	f
5999	22.625	2026-02-02 09:52:37.025+00	f
6004	22.875	2026-02-02 09:52:55.294+00	f
6009	22.625	2026-02-02 09:53:10.514+00	f
6014	22.9	2026-02-02 09:53:25.734+00	f
6019	22.65	2026-02-02 09:53:40.954+00	f
6024	22.9	2026-02-02 09:53:56.179+00	f
6029	22.9	2026-02-02 09:54:11.399+00	f
6034	22.9	2026-02-02 09:54:26.617+00	f
6039	22.925	2026-02-02 09:54:41.841+00	f
6044	22.925	2026-02-02 09:54:57.062+00	f
6049	22.95	2026-02-02 09:55:13.826+00	f
6054	22.95	2026-02-02 09:55:27.507+00	f
6059	22.95	2026-02-02 09:55:42.726+00	f
6064	22.975	2026-02-02 09:55:57.948+00	f
6069	22.975	2026-02-02 09:56:13.171+00	f
6074	22.975	2026-02-02 09:56:28.391+00	f
6079	22.975	2026-02-02 09:56:43.613+00	f
6084	22.975	2026-02-02 09:57:00.853+00	f
6089	22.975	2026-02-02 09:57:14.053+00	f
6094	23.0	2026-02-02 09:57:29.277+00	f
6099	23.0	2026-02-02 09:57:44.499+00	f
6104	23.0	2026-02-02 09:57:59.717+00	f
6109	23.025	2026-02-02 09:58:15.417+00	f
6114	23.025	2026-02-02 09:58:30.16+00	f
6119	23.025	2026-02-02 09:58:45.379+00	f
6124	23.025	2026-02-02 09:59:00.6+00	f
6129	23.025	2026-02-02 09:59:15.823+00	f
6134	23.05	2026-02-02 09:59:31.042+00	f
6139	23.05	2026-02-02 09:59:46.267+00	f
6144	23.05	2026-02-02 10:00:01.487+00	f
6149	23.05	2026-02-02 10:00:18.521+00	f
6154	23.05	2026-02-02 10:00:31.932+00	f
6159	23.05	2026-02-02 10:00:47.151+00	f
6164	23.05	2026-02-02 10:01:02.375+00	f
6169	23.075	2026-02-02 10:01:20.706+00	f
6174	23.075	2026-02-02 10:01:35.861+00	f
6179	23.075	2026-02-02 10:01:51.086+00	f
6184	23.075	2026-02-02 10:02:06.308+00	f
6189	23.075	2026-02-02 10:02:21.528+00	f
6194	23.075	2026-02-02 10:02:36.749+00	f
6199	23.325	2026-02-02 10:02:51.973+00	f
6204	23.1	2026-02-02 10:03:07.193+00	f
6209	23.35	2026-02-02 10:03:23.784+00	f
6214	23.35	2026-02-02 10:03:37.635+00	f
6219	23.35	2026-02-02 10:03:52.859+00	f
6224	23.35	2026-02-02 10:04:08.694+00	f
6229	23.1	2026-02-02 10:04:23.3+00	f
6234	23.35	2026-02-02 10:04:38.525+00	f
6239	23.35	2026-02-02 10:04:57.675+00	f
6243	23.35	2026-02-02 10:05:09.743+00	f
6248	23.1	2026-02-02 10:05:24.913+00	f
6253	23.1	2026-02-02 10:05:40.079+00	f
6256	23.075	2026-02-02 10:05:52.189+00	f
6261	23.075	2026-02-02 10:06:04.302+00	f
6266	23.075	2026-02-02 10:06:19.472+00	f
6271	23.05	2026-02-02 10:06:34.641+00	f
6276	23.05	2026-02-02 10:06:49.819+00	f
6281	23.05	2026-02-02 10:07:04.994+00	f
6286	23.025	2026-02-02 10:07:20.164+00	f
6291	23.025	2026-02-02 10:07:35.335+00	f
6296	23.025	2026-02-02 10:07:50.503+00	f
6301	23.025	2026-02-02 10:08:05.673+00	f
6306	23.025	2026-02-02 10:08:20.843+00	f
6311	23.025	2026-02-02 10:08:36.013+00	f
6316	23.05	2026-02-02 10:08:51.181+00	f
6321	23.05	2026-02-02 10:09:06.35+00	f
6326	23.05	2026-02-02 10:09:21.52+00	f
6331	23.05	2026-02-02 10:09:36.689+00	f
6336	23.05	2026-02-02 10:09:51.859+00	f
6341	23.075	2026-02-02 10:10:07.029+00	f
6346	23.325	2026-02-02 10:10:22.2+00	f
6351	23.325	2026-02-02 10:10:39.944+00	f
6356	23.1	2026-02-02 10:10:52.54+00	f
6360	23.1	2026-02-02 10:11:04.675+00	f
6365	23.35	2026-02-02 10:11:19.845+00	f
6370	23.35	2026-02-02 10:11:35.013+00	f
6375	23.1	2026-02-02 10:11:50.184+00	f
6380	23.1	2026-02-02 10:12:05.354+00	f
6385	23.1	2026-02-02 10:12:20.525+00	f
6390	23.375	2026-02-02 10:12:35.696+00	f
6395	23.125	2026-02-02 10:12:50.865+00	f
6399	23.375	2026-02-02 10:13:03.02+00	f
6404	23.125	2026-02-02 10:13:18.17+00	f
6409	23.125	2026-02-02 10:13:33.394+00	f
6414	23.125	2026-02-02 10:13:48.618+00	f
6418	23.35	2026-02-02 10:14:06.788+00	f
6423	23.375	2026-02-02 10:14:21.911+00	f
6428	23.375	2026-02-02 10:14:37.081+00	f
6433	23.1	2026-02-02 10:14:52.251+00	f
6438	23.1	2026-02-02 10:15:07.419+00	f
6443	23.1	2026-02-02 10:15:22.583+00	f
6448	23.1	2026-02-02 10:15:37.746+00	f
6453	23.075	2026-02-02 10:15:52.915+00	f
6458	23.125	2026-02-02 10:17:55.36+00	f
6461	23.375	2026-02-02 10:18:03.368+00	f
6466	23.375	2026-02-02 10:18:18.491+00	f
6471	23.125	2026-02-02 10:18:33.666+00	f
6476	23.125	2026-02-02 10:18:48.842+00	f
6481	23.125	2026-02-02 10:19:04.014+00	f
6486	23.1	2026-02-02 10:19:19.19+00	f
6491	23.1	2026-02-02 10:19:34.365+00	f
6496	23.1	2026-02-02 10:19:49.54+00	f
7034	23.25	2026-02-03 06:11:38.314+00	t
7039	23.25	2026-02-03 06:11:53.435+00	t
7043	23.025	2026-02-03 06:12:05.572+00	t
7048	23.025	2026-02-03 06:12:20.75+00	t
7053	23.275	2026-02-03 06:12:35.926+00	t
7058	23.275	2026-02-03 06:12:51.099+00	t
7061	23.275	2026-02-03 06:13:00.205+00	t
7065	23.275	2026-02-03 06:13:12.346+00	t
7070	23.3	2026-02-03 06:13:27.52+00	t
7075	23.275	2026-02-03 06:13:42.647+00	t
7080	24.3	2026-02-03 06:13:57.823+00	t
7084	23.55	2026-02-03 06:14:09.916+00	t
7089	23.55	2026-02-03 06:14:25.091+00	t
7094	23.3	2026-02-03 06:14:40.217+00	t
7099	23.3	2026-02-03 06:14:55.344+00	t
7103	23.325	2026-02-03 06:15:07.438+00	t
7108	23.325	2026-02-03 06:15:22.612+00	t
7113	23.325	2026-02-03 06:15:37.788+00	t
7118	23.325	2026-02-03 06:15:52.963+00	t
7127	23.575	2026-02-03 06:16:20.278+00	t
7132	23.325	2026-02-03 06:16:35.452+00	t
7137	23.325	2026-02-03 06:16:50.626+00	t
7142	23.35	2026-02-03 06:17:05.801+00	t
7146	23.35	2026-02-03 06:17:17.941+00	t
7151	23.35	2026-02-03 06:17:33.116+00	t
7156	23.35	2026-02-03 06:17:48.29+00	t
5960	22.575	2026-02-02 09:50:38.331+00	f
5965	22.575	2026-02-02 09:50:53.545+00	f
5970	22.575	2026-02-02 09:51:08.76+00	f
5975	22.575	2026-02-02 09:51:23.975+00	f
5980	22.6	2026-02-02 09:51:39.189+00	f
5985	22.6	2026-02-02 09:51:59.591+00	f
5990	22.6	2026-02-02 09:52:09.63+00	f
5995	22.6	2026-02-02 09:52:24.85+00	f
6000	22.875	2026-02-02 09:52:40.07+00	f
6005	22.875	2026-02-02 09:52:58.339+00	f
6010	22.875	2026-02-02 09:53:13.559+00	f
6015	22.9	2026-02-02 09:53:28.778+00	f
6020	22.9	2026-02-02 09:53:43.999+00	f
6025	22.9	2026-02-02 09:53:59.222+00	f
6030	22.9	2026-02-02 09:54:14.442+00	f
6035	22.925	2026-02-02 09:54:29.661+00	f
6040	22.925	2026-02-02 09:54:44.885+00	f
6045	22.925	2026-02-02 09:55:00.106+00	f
6050	22.95	2026-02-02 09:55:15.326+00	f
6055	22.95	2026-02-02 09:55:30.551+00	f
6060	22.95	2026-02-02 09:55:45.77+00	f
6065	22.975	2026-02-02 09:56:00.993+00	f
6070	22.975	2026-02-02 09:56:16.216+00	f
6075	22.975	2026-02-02 09:56:31.435+00	f
6080	22.975	2026-02-02 09:56:46.658+00	f
6085	22.975	2026-02-02 09:57:02.915+00	f
6090	22.975	2026-02-02 09:57:17.097+00	f
6095	23.0	2026-02-02 09:57:32.322+00	f
6100	23.0	2026-02-02 09:57:47.542+00	f
6105	23.0	2026-02-02 09:58:02.761+00	f
6110	23.025	2026-02-02 09:58:17.982+00	f
6115	23.025	2026-02-02 09:58:33.204+00	f
6120	23.025	2026-02-02 09:58:48.423+00	f
6125	23.025	2026-02-02 09:59:03.646+00	f
6130	23.025	2026-02-02 09:59:18.867+00	f
6135	23.05	2026-02-02 09:59:34.091+00	f
6140	23.05	2026-02-02 09:59:49.311+00	f
6145	23.05	2026-02-02 10:00:04.531+00	f
6150	23.05	2026-02-02 10:00:20.358+00	f
6155	23.05	2026-02-02 10:00:34.976+00	f
6160	23.05	2026-02-02 10:00:50.195+00	f
6165	23.05	2026-02-02 10:01:05.42+00	f
6170	23.325	2026-02-02 10:01:23.684+00	f
6175	23.075	2026-02-02 10:01:41.648+00	f
6180	23.075	2026-02-02 10:01:54.13+00	f
6185	23.075	2026-02-02 10:02:09.351+00	f
6190	23.075	2026-02-02 10:02:24.572+00	f
6195	23.075	2026-02-02 10:02:39.794+00	f
6200	23.075	2026-02-02 10:02:55.018+00	f
6205	23.1	2026-02-02 10:03:10.237+00	f
6210	23.35	2026-02-02 10:03:25.84+00	f
6215	23.35	2026-02-02 10:03:40.68+00	f
6220	23.35	2026-02-02 10:03:55.903+00	f
6225	23.35	2026-02-02 10:04:11.124+00	f
6230	23.1	2026-02-02 10:04:26.345+00	f
6235	23.35	2026-02-02 10:04:41.569+00	f
6240	23.1	2026-02-02 10:05:00.713+00	f
6244	23.1	2026-02-02 10:05:12.776+00	f
6249	23.1	2026-02-02 10:05:27.946+00	f
6257	23.075	2026-02-02 10:05:52.262+00	f
6262	23.075	2026-02-02 10:06:07.336+00	f
6267	23.05	2026-02-02 10:06:22.506+00	f
6272	23.05	2026-02-02 10:06:37.681+00	f
6277	23.05	2026-02-02 10:06:59.797+00	f
6282	23.05	2026-02-02 10:07:08.029+00	f
6287	23.025	2026-02-02 10:07:25.221+00	f
6292	23.025	2026-02-02 10:07:38.368+00	f
6297	23.025	2026-02-02 10:07:53.537+00	f
6302	23.025	2026-02-02 10:08:08.707+00	f
6307	23.025	2026-02-02 10:08:23.876+00	f
6312	23.025	2026-02-02 10:08:39.047+00	f
6317	23.05	2026-02-02 10:08:54.216+00	f
6323	23.05	2026-02-02 10:09:12.418+00	f
6328	23.05	2026-02-02 10:09:27.589+00	f
6333	23.05	2026-02-02 10:09:42.758+00	f
6338	23.075	2026-02-02 10:09:57.927+00	f
6343	23.075	2026-02-02 10:10:13.097+00	f
6348	23.075	2026-02-02 10:10:28.267+00	f
6353	23.075	2026-02-02 10:10:45.07+00	f
6358	23.35	2026-02-02 10:10:58.607+00	f
6362	23.35	2026-02-02 10:11:10.743+00	f
6367	23.35	2026-02-02 10:11:25.912+00	f
6372	23.35	2026-02-02 10:11:41.083+00	f
6377	23.35	2026-02-02 10:11:56.252+00	f
6382	23.1	2026-02-02 10:12:11.423+00	f
6387	23.1	2026-02-02 10:12:26.594+00	f
6392	23.375	2026-02-02 10:12:41.764+00	f
6397	23.375	2026-02-02 10:12:56.932+00	f
6401	23.375	2026-02-02 10:13:09.039+00	f
6406	23.375	2026-02-02 10:13:24.464+00	f
6411	23.125	2026-02-02 10:13:39.484+00	f
6420	23.375	2026-02-02 10:14:12.808+00	f
6425	23.125	2026-02-02 10:14:27.978+00	f
6430	23.375	2026-02-02 10:14:43.149+00	f
6435	23.6	2026-02-02 10:14:58.32+00	f
6440	23.1	2026-02-02 10:15:13.484+00	f
6445	23.1	2026-02-02 10:15:28.65+00	f
6450	23.075	2026-02-02 10:15:43.813+00	f
6455	23.075	2026-02-02 10:15:58.983+00	f
6459	23.375	2026-02-02 10:17:57.289+00	f
6463	23.375	2026-02-02 10:18:09.386+00	f
6468	23.125	2026-02-02 10:18:24.561+00	f
6473	23.125	2026-02-02 10:18:39.736+00	f
6478	23.125	2026-02-02 10:18:54.911+00	f
6483	23.125	2026-02-02 10:19:10.085+00	f
6488	23.1	2026-02-02 10:19:25.26+00	f
6493	23.1	2026-02-02 10:19:40.434+00	f
6498	23.075	2026-02-02 10:19:55.609+00	f
7036	23.0	2026-02-03 06:11:44.334+00	t
7041	23.025	2026-02-03 06:11:59.503+00	t
7045	23.275	2026-02-03 06:12:11.644+00	t
7050	23.275	2026-02-03 06:12:26.82+00	t
7055	23.275	2026-02-03 06:12:41.996+00	t
7067	23.3	2026-02-03 06:13:18.416+00	t
7072	23.3	2026-02-03 06:13:33.542+00	t
7077	23.3	2026-02-03 06:13:48.716+00	t
7082	24.3	2026-02-03 06:14:03.894+00	t
7086	23.55	2026-02-03 06:14:15.986+00	t
7091	23.55	2026-02-03 06:14:31.113+00	t
7096	23.3	2026-02-03 06:14:46.24+00	t
7101	23.325	2026-02-03 06:15:01.415+00	t
7105	23.325	2026-02-03 06:15:13.507+00	t
7110	23.325	2026-02-03 06:15:28.683+00	t
7115	23.325	2026-02-03 06:15:43.858+00	t
7120	23.325	2026-02-03 06:15:59.032+00	t
7124	23.575	2026-02-03 06:16:11.172+00	t
7129	23.575	2026-02-03 06:16:26.347+00	t
7134	23.325	2026-02-03 06:16:41.522+00	t
7139	23.35	2026-02-03 06:16:56.697+00	t
7143	23.35	2026-02-03 06:17:08.836+00	t
7148	23.35	2026-02-03 06:17:24.011+00	t
7153	23.35	2026-02-03 06:17:39.185+00	t
7158	23.85	2026-02-03 06:17:54.361+00	t
7167	23.85	2026-02-03 06:18:21.675+00	t
7172	23.35	2026-02-03 06:18:36.85+00	t
7177	23.35	2026-02-03 06:18:52.025+00	t
5961	22.575	2026-02-02 09:50:41.374+00	f
5966	22.575	2026-02-02 09:50:56.588+00	f
5971	22.575	2026-02-02 09:51:11.803+00	f
5976	22.6	2026-02-02 09:51:27.018+00	f
5981	22.85	2026-02-02 09:51:42.232+00	f
5986	22.6	2026-02-02 09:52:01.46+00	f
5991	22.6	2026-02-02 09:52:12.674+00	f
5996	22.6	2026-02-02 09:52:27.894+00	f
6001	22.625	2026-02-02 09:52:53.125+00	f
6006	22.875	2026-02-02 09:53:01.383+00	f
6011	22.65	2026-02-02 09:53:16.602+00	f
6016	22.9	2026-02-02 09:53:31.821+00	f
6021	22.9	2026-02-02 09:53:47.043+00	f
6026	22.9	2026-02-02 09:54:02.267+00	f
6031	22.9	2026-02-02 09:54:17.486+00	f
6036	22.925	2026-02-02 09:54:32.705+00	f
6041	22.925	2026-02-02 09:54:47.93+00	f
6046	22.95	2026-02-02 09:55:03.15+00	f
6051	22.95	2026-02-02 09:55:18.372+00	f
6056	22.95	2026-02-02 09:55:33.595+00	f
6061	22.95	2026-02-02 09:55:48.814+00	f
6066	22.975	2026-02-02 09:56:04.038+00	f
6071	22.975	2026-02-02 09:56:19.26+00	f
6076	22.975	2026-02-02 09:56:34.478+00	f
6081	22.975	2026-02-02 09:56:49.702+00	f
6086	22.975	2026-02-02 09:57:04.922+00	f
6091	23.0	2026-02-02 09:57:20.141+00	f
6096	23.0	2026-02-02 09:57:37.323+00	f
6101	23.0	2026-02-02 09:57:50.586+00	f
6106	23.025	2026-02-02 09:58:05.805+00	f
6111	23.025	2026-02-02 09:58:21.847+00	f
6116	23.025	2026-02-02 09:58:36.248+00	f
6121	23.025	2026-02-02 09:58:51.467+00	f
6126	23.025	2026-02-02 09:59:06.691+00	f
6131	23.025	2026-02-02 09:59:21.911+00	f
6136	23.3	2026-02-02 09:59:37.131+00	f
6141	23.05	2026-02-02 09:59:52.356+00	f
6146	23.05	2026-02-02 10:00:07.574+00	f
6151	23.05	2026-02-02 10:00:22.799+00	f
6156	23.05	2026-02-02 10:00:38.019+00	f
6161	23.05	2026-02-02 10:00:53.238+00	f
6166	23.05	2026-02-02 10:01:18.469+00	f
6171	23.075	2026-02-02 10:01:26.729+00	f
6176	23.075	2026-02-02 10:01:41.951+00	f
6181	23.075	2026-02-02 10:01:57.175+00	f
6186	23.075	2026-02-02 10:02:12.396+00	f
6191	23.075	2026-02-02 10:02:27.617+00	f
6196	23.075	2026-02-02 10:02:44.269+00	f
6201	23.075	2026-02-02 10:02:58.062+00	f
6206	23.35	2026-02-02 10:03:13.281+00	f
6211	23.35	2026-02-02 10:03:28.501+00	f
6216	23.1	2026-02-02 10:03:43.725+00	f
6221	23.1	2026-02-02 10:03:58.948+00	f
6226	23.35	2026-02-02 10:04:14.168+00	f
6231	23.1	2026-02-02 10:04:29.389+00	f
6236	23.1	2026-02-02 10:04:44.612+00	f
6245	23.1	2026-02-02 10:05:15.81+00	f
6250	23.1	2026-02-02 10:05:30.98+00	f
6254	23.075	2026-02-02 10:05:43.127+00	f
6258	23.075	2026-02-02 10:05:55.201+00	f
6263	23.075	2026-02-02 10:06:10.37+00	f
6268	23.05	2026-02-02 10:06:25.54+00	f
6273	23.05	2026-02-02 10:06:40.716+00	f
6278	23.05	2026-02-02 10:06:59.951+00	f
6283	23.05	2026-02-02 10:07:11.064+00	f
6288	23.025	2026-02-02 10:07:26.232+00	f
6293	23.025	2026-02-02 10:07:41.402+00	f
6298	23.025	2026-02-02 10:07:56.57+00	f
6303	23.025	2026-02-02 10:08:11.74+00	f
6308	23.025	2026-02-02 10:08:26.911+00	f
6313	23.025	2026-02-02 10:08:42.081+00	f
6318	23.05	2026-02-02 10:08:57.249+00	f
6322	23.05	2026-02-02 10:09:09.385+00	f
6327	23.05	2026-02-02 10:09:25.899+00	f
6332	23.05	2026-02-02 10:09:39.723+00	f
6337	23.075	2026-02-02 10:09:54.893+00	f
6342	23.075	2026-02-02 10:10:10.062+00	f
6347	23.075	2026-02-02 10:10:25.355+00	f
6352	23.325	2026-02-02 10:10:42.009+00	f
6357	23.1	2026-02-02 10:10:55.573+00	f
6361	23.35	2026-02-02 10:11:07.71+00	f
6366	23.35	2026-02-02 10:11:22.878+00	f
6371	23.35	2026-02-02 10:11:38.048+00	f
6376	23.1	2026-02-02 10:11:53.219+00	f
6381	23.35	2026-02-02 10:12:08.389+00	f
6386	23.35	2026-02-02 10:12:23.558+00	f
6391	23.125	2026-02-02 10:12:38.729+00	f
6396	23.125	2026-02-02 10:12:53.899+00	f
6400	23.625	2026-02-02 10:13:06.047+00	f
6405	23.375	2026-02-02 10:13:21.218+00	f
6410	23.125	2026-02-02 10:13:36.439+00	f
6415	23.375	2026-02-02 10:13:57.709+00	f
6419	23.375	2026-02-02 10:14:09.775+00	f
6424	23.375	2026-02-02 10:14:24.944+00	f
6429	23.375	2026-02-02 10:14:40.115+00	f
6434	23.1	2026-02-02 10:14:55.287+00	f
6439	23.1	2026-02-02 10:15:10.452+00	f
6444	23.075	2026-02-02 10:15:25.616+00	f
6449	23.075	2026-02-02 10:15:40.78+00	f
6454	23.325	2026-02-02 10:15:55.95+00	f
6462	23.625	2026-02-02 10:18:06.387+00	f
6467	23.125	2026-02-02 10:18:21.526+00	f
6472	23.375	2026-02-02 10:18:36.7+00	f
6477	23.375	2026-02-02 10:18:51.876+00	f
6482	23.125	2026-02-02 10:19:07.051+00	f
6487	23.1	2026-02-02 10:19:22.225+00	f
6492	23.1	2026-02-02 10:19:37.399+00	f
6497	23.1	2026-02-02 10:19:52.574+00	f
7054	23.275	2026-02-03 06:12:38.961+00	t
7059	23.275	2026-02-03 06:12:54.135+00	t
7062	23.275	2026-02-03 06:13:03.24+00	t
7066	23.05	2026-02-03 06:13:15.381+00	t
7071	23.3	2026-02-03 06:13:30.507+00	t
7076	23.275	2026-02-03 06:13:45.681+00	t
7081	24.3	2026-02-03 06:14:00.858+00	t
7085	23.55	2026-02-03 06:14:12.952+00	t
7090	23.55	2026-02-03 06:14:28.077+00	t
7095	23.3	2026-02-03 06:14:43.253+00	t
7100	23.3	2026-02-03 06:14:58.38+00	t
7104	23.3	2026-02-03 06:15:10.473+00	t
7109	23.325	2026-02-03 06:15:25.649+00	t
7114	23.325	2026-02-03 06:15:40.822+00	t
7119	23.325	2026-02-03 06:15:55.997+00	t
7123	23.575	2026-02-03 06:16:08.138+00	t
7128	23.575	2026-02-03 06:16:23.312+00	t
7133	23.325	2026-02-03 06:16:38.487+00	t
7138	23.35	2026-02-03 06:16:53.661+00	t
7147	23.35	2026-02-03 06:17:20.976+00	t
7152	23.35	2026-02-03 06:17:36.151+00	t
7157	23.35	2026-02-03 06:17:51.327+00	t
7162	23.35	2026-02-03 06:18:06.499+00	t
7166	23.35	2026-02-03 06:18:18.641+00	t
7171	23.35	2026-02-03 06:18:33.814+00	t
7176	23.35	2026-02-03 06:18:48.99+00	t
7181	23.35	2026-02-03 06:19:04.164+00	t
7185	23.35	2026-02-03 06:19:16.306+00	t
5962	22.575	2026-02-02 09:50:44.417+00	f
5967	22.575	2026-02-02 09:50:59.631+00	f
5972	22.575	2026-02-02 09:51:15.67+00	f
5977	22.6	2026-02-02 09:51:30.061+00	f
5982	22.6	2026-02-02 09:51:45.276+00	f
5987	22.6	2026-02-02 09:52:03.343+00	f
5992	22.6	2026-02-02 09:52:15.719+00	f
5997	22.625	2026-02-02 09:52:30.938+00	f
6002	22.625	2026-02-02 09:52:53.205+00	f
6007	22.875	2026-02-02 09:53:04.426+00	f
6012	22.9	2026-02-02 09:53:19.646+00	f
6017	22.9	2026-02-02 09:53:34.865+00	f
6022	22.9	2026-02-02 09:53:50.088+00	f
6027	22.9	2026-02-02 09:54:05.311+00	f
6032	22.9	2026-02-02 09:54:20.53+00	f
6037	22.925	2026-02-02 09:54:35.75+00	f
6042	22.925	2026-02-02 09:54:50.975+00	f
6047	22.95	2026-02-02 09:55:06.194+00	f
6052	22.95	2026-02-02 09:55:21.417+00	f
6057	22.95	2026-02-02 09:55:36.639+00	f
6062	22.95	2026-02-02 09:55:52.269+00	f
6067	22.975	2026-02-02 09:56:07.083+00	f
6072	22.975	2026-02-02 09:56:22.303+00	f
6077	22.975	2026-02-02 09:56:37.523+00	f
6082	22.975	2026-02-02 09:56:52.746+00	f
6087	22.975	2026-02-02 09:57:07.965+00	f
6092	23.0	2026-02-02 09:57:23.187+00	f
6097	23.0	2026-02-02 09:57:39.376+00	f
6102	23.0	2026-02-02 09:57:53.63+00	f
6107	23.025	2026-02-02 09:58:08.849+00	f
6112	23.025	2026-02-02 09:58:24.072+00	f
6117	23.025	2026-02-02 09:58:39.292+00	f
6122	23.025	2026-02-02 09:58:54.511+00	f
6127	23.025	2026-02-02 09:59:09.735+00	f
6132	23.025	2026-02-02 09:59:24.954+00	f
6137	23.05	2026-02-02 09:59:40.189+00	f
6142	23.05	2026-02-02 09:59:55.399+00	f
6147	23.05	2026-02-02 10:00:10.618+00	f
6152	23.05	2026-02-02 10:00:25.843+00	f
6157	23.05	2026-02-02 10:00:41.063+00	f
6162	23.05	2026-02-02 10:00:56.283+00	f
6167	23.075	2026-02-02 10:01:18.56+00	f
6172	23.075	2026-02-02 10:01:29.773+00	f
6177	23.075	2026-02-02 10:01:44.996+00	f
6182	23.075	2026-02-02 10:02:00.219+00	f
6187	23.075	2026-02-02 10:02:15.44+00	f
6192	23.075	2026-02-02 10:02:30.661+00	f
6197	23.325	2026-02-02 10:02:45.884+00	f
6202	23.075	2026-02-02 10:03:01.106+00	f
6207	23.1	2026-02-02 10:03:16.325+00	f
6212	23.35	2026-02-02 10:03:31.545+00	f
6217	23.1	2026-02-02 10:03:46.771+00	f
6222	23.35	2026-02-02 10:04:01.992+00	f
6227	23.35	2026-02-02 10:04:17.211+00	f
6232	23.35	2026-02-02 10:04:32.435+00	f
6237	23.1	2026-02-02 10:04:47.656+00	f
6241	23.1	2026-02-02 10:05:03.739+00	f
6246	23.1	2026-02-02 10:05:18.844+00	f
6251	23.35	2026-02-02 10:05:34.013+00	f
6259	23.075	2026-02-02 10:05:58.234+00	f
6264	23.075	2026-02-02 10:06:13.404+00	f
6269	23.075	2026-02-02 10:06:28.573+00	f
6274	23.05	2026-02-02 10:06:43.75+00	f
6279	23.05	2026-02-02 10:07:00.368+00	f
6284	23.025	2026-02-02 10:07:14.099+00	f
6289	23.025	2026-02-02 10:07:32.917+00	f
6294	23.025	2026-02-02 10:07:44.435+00	f
6299	23.025	2026-02-02 10:07:59.604+00	f
6304	23.025	2026-02-02 10:08:14.774+00	f
6309	23.025	2026-02-02 10:08:29.944+00	f
6314	23.025	2026-02-02 10:08:45.114+00	f
6319	23.05	2026-02-02 10:09:00.283+00	f
6324	23.05	2026-02-02 10:09:15.452+00	f
6329	23.05	2026-02-02 10:09:30.622+00	f
6334	23.05	2026-02-02 10:09:45.792+00	f
6339	23.075	2026-02-02 10:10:00.962+00	f
6344	23.325	2026-02-02 10:10:16.132+00	f
6349	23.075	2026-02-02 10:10:34.578+00	f
6354	23.075	2026-02-02 10:10:46.472+00	f
6363	23.35	2026-02-02 10:11:14.599+00	f
6368	23.35	2026-02-02 10:11:28.945+00	f
6373	23.1	2026-02-02 10:11:44.116+00	f
6378	23.35	2026-02-02 10:11:59.286+00	f
6383	23.35	2026-02-02 10:12:14.458+00	f
6388	23.125	2026-02-02 10:12:29.627+00	f
6393	23.375	2026-02-02 10:12:44.798+00	f
6398	23.375	2026-02-02 10:12:59.967+00	f
6402	23.375	2026-02-02 10:13:12.084+00	f
6407	23.125	2026-02-02 10:13:27.306+00	f
6412	23.125	2026-02-02 10:13:42.529+00	f
6416	23.35	2026-02-02 10:14:00.746+00	f
6421	23.375	2026-02-02 10:14:15.842+00	f
6426	23.375	2026-02-02 10:14:31.012+00	f
6431	23.1	2026-02-02 10:14:46.182+00	f
6436	23.6	2026-02-02 10:15:01.352+00	f
6441	23.1	2026-02-02 10:15:16.517+00	f
6446	23.1	2026-02-02 10:15:31.681+00	f
6451	23.075	2026-02-02 10:15:46.847+00	f
6456	23.375	2026-02-02 10:17:48.209+00	f
6460	23.125	2026-02-02 10:18:00.323+00	f
6464	23.125	2026-02-02 10:18:12.422+00	f
6469	23.125	2026-02-02 10:18:27.595+00	f
6474	23.125	2026-02-02 10:18:42.77+00	f
6479	23.125	2026-02-02 10:18:57.945+00	f
6484	23.1	2026-02-02 10:19:13.12+00	f
6489	23.1	2026-02-02 10:19:28.295+00	f
6494	23.1	2026-02-02 10:19:43.471+00	f
6499	23.075	2026-02-02 10:19:58.643+00	f
6500	23.075	2026-02-02 10:20:01.68+00	f
6501	23.075	2026-02-02 10:20:04.715+00	f
6502	20.375	2026-02-03 00:17:19.866+00	t
6503	20.375	2026-02-03 00:17:22.898+00	t
6504	20.375	2026-02-03 00:17:25.934+00	t
6505	20.375	2026-02-03 00:17:28.969+00	t
6506	20.375	2026-02-03 00:17:32.006+00	t
6507	20.375	2026-02-03 00:17:34.993+00	t
6508	20.375	2026-02-03 00:17:38.029+00	t
7088	23.55	2026-02-03 06:14:22.055+00	t
7093	23.3	2026-02-03 06:14:37.182+00	t
6511	22.125	2026-02-03 05:12:57.17+00	t
6512	22.125	2026-02-03 05:13:00.206+00	t
6513	22.125	2026-02-03 05:13:03.242+00	t
6514	22.125	2026-02-03 05:13:06.278+00	t
6515	22.125	2026-02-03 05:13:09.314+00	t
6516	22.125	2026-02-03 05:13:12.348+00	t
6517	22.125	2026-02-03 05:13:15.383+00	t
6518	22.125	2026-02-03 05:13:18.419+00	t
6519	22.125	2026-02-03 05:13:21.455+00	t
6520	22.125	2026-02-03 05:13:24.49+00	t
6521	22.125	2026-02-03 05:13:27.525+00	t
6522	22.125	2026-02-03 05:13:30.561+00	t
6523	22.375	2026-02-03 05:13:33.596+00	t
6524	22.375	2026-02-03 05:13:36.643+00	t
6525	22.375	2026-02-03 05:13:39.656+00	t
6526	22.375	2026-02-03 05:13:42.661+00	t
6527	22.375	2026-02-03 05:13:45.695+00	t
6528	22.375	2026-02-03 05:13:48.731+00	t
6531	22.375	2026-02-03 05:13:57.841+00	t
6534	22.375	2026-02-03 05:14:06.92+00	t
6537	21.9	2026-02-03 05:14:16.03+00	t
6541	21.9	2026-02-03 05:14:28.129+00	t
6543	21.9	2026-02-03 05:14:34.222+00	t
6547	22.4	2026-02-03 05:14:46.298+00	t
6552	22.4	2026-02-03 05:15:01.37+00	t
6556	22.4	2026-02-03 05:15:13.517+00	t
6560	22.4	2026-02-03 05:15:25.663+00	t
6564	22.4	2026-02-03 05:15:37.81+00	t
6568	22.4	2026-02-03 05:15:49.955+00	t
6571	22.4	2026-02-03 05:15:59.064+00	t
6575	22.4	2026-02-03 05:16:11.212+00	t
6582	22.4	2026-02-03 05:18:33.827+00	t
6585	22.4	2026-02-03 05:18:42.974+00	t
6592	21.925	2026-02-03 05:19:04.132+00	t
6593	22.5	2026-02-03 05:49:03.575+00	t
6594	22.5	2026-02-03 05:49:06.61+00	t
6600	22.5	2026-02-03 05:49:24.766+00	t
6605	22.5	2026-02-03 05:49:39.985+00	t
6610	22.5	2026-02-03 05:49:55.203+00	t
6617	22.525	2026-02-03 05:50:26.877+00	t
6623	23.025	2026-02-03 05:50:45.082+00	t
6628	22.775	2026-02-03 05:51:00.201+00	t
6632	22.775	2026-02-03 05:51:12.337+00	t
6637	22.775	2026-02-03 05:51:27.506+00	t
6642	23.025	2026-02-03 05:51:42.676+00	t
6647	23.525	2026-02-03 05:51:57.846+00	t
6651	22.8	2026-02-03 05:52:09.987+00	t
6656	22.55	2026-02-03 05:52:25.139+00	t
6661	22.55	2026-02-03 05:52:40.291+00	t
6668	22.8	2026-02-03 05:53:01.488+00	t
6672	22.8	2026-02-03 05:53:13.613+00	t
6677	22.8	2026-02-03 05:53:28.842+00	t
6682	22.8	2026-02-03 05:53:44.076+00	t
6687	22.8	2026-02-03 05:53:59.307+00	t
6691	22.8	2026-02-03 05:54:11.493+00	t
6696	22.8	2026-02-03 05:54:26.724+00	t
6701	22.8	2026-02-03 05:54:41.955+00	t
6706	22.825	2026-02-03 05:54:57.176+00	t
6710	22.825	2026-02-03 05:55:09.363+00	t
6715	22.825	2026-02-03 05:55:31.671+00	t
6719	22.825	2026-02-03 05:55:43.787+00	t
6724	22.825	2026-02-03 05:55:58.962+00	t
6728	22.825	2026-02-03 05:56:11.102+00	t
6733	22.825	2026-02-03 05:56:26.277+00	t
6738	22.85	2026-02-03 05:56:41.452+00	t
6743	22.85	2026-02-03 05:56:56.627+00	t
6747	22.85	2026-02-03 05:57:08.775+00	t
6752	22.85	2026-02-03 05:57:23.898+00	t
6757	22.85	2026-02-03 05:57:38.984+00	t
6762	22.85	2026-02-03 05:57:54.114+00	t
6766	22.85	2026-02-03 05:58:06.206+00	t
6771	22.6	2026-02-03 05:58:21.336+00	t
6776	22.6	2026-02-03 05:58:36.473+00	t
6781	23.1	2026-02-03 05:58:51.547+00	t
6785	22.6	2026-02-03 05:59:03.64+00	t
6790	23.1	2026-02-03 05:59:18.794+00	t
6795	23.1	2026-02-03 05:59:33.924+00	t
6800	22.85	2026-02-03 05:59:49.097+00	t
6809	22.6	2026-02-03 06:00:16.315+00	t
6814	23.35	2026-02-03 06:00:31.442+00	t
6819	23.35	2026-02-03 06:00:46.569+00	t
6824	23.1	2026-02-03 06:01:01.696+00	t
6828	23.1	2026-02-03 06:01:13.836+00	t
6833	22.85	2026-02-03 06:01:29.011+00	t
6838	23.1	2026-02-03 06:01:44.139+00	t
6843	22.85	2026-02-03 06:01:59.313+00	t
6847	22.6	2026-02-03 06:02:11.452+00	t
6852	22.85	2026-02-03 06:02:26.579+00	t
6857	22.875	2026-02-03 06:02:41.754+00	t
6862	22.875	2026-02-03 06:02:56.929+00	t
6866	22.625	2026-02-03 06:03:09.069+00	t
6871	22.625	2026-02-03 06:03:24.244+00	t
6876	22.9	2026-02-03 06:03:39.369+00	t
6881	22.65	2026-02-03 06:03:54.495+00	t
6885	22.9	2026-02-03 06:04:06.587+00	t
6890	22.65	2026-02-03 06:04:21.714+00	t
6895	22.65	2026-02-03 06:04:36.888+00	t
6900	22.65	2026-02-03 06:04:52.015+00	t
6904	22.9	2026-02-03 06:05:04.107+00	t
6909	22.675	2026-02-03 06:05:19.236+00	t
6914	23.425	2026-02-03 06:05:34.403+00	t
6919	22.925	2026-02-03 06:05:49.578+00	t
6928	23.675	2026-02-03 06:06:16.893+00	t
6933	22.925	2026-02-03 06:06:32.069+00	t
6938	23.425	2026-02-03 06:06:47.237+00	t
6943	23.45	2026-02-03 06:07:02.411+00	t
6947	22.95	2026-02-03 06:07:14.496+00	t
7098	23.3	2026-02-03 06:14:52.31+00	t
7107	23.325	2026-02-03 06:15:19.578+00	t
7112	23.325	2026-02-03 06:15:34.753+00	t
7117	23.325	2026-02-03 06:15:49.927+00	t
7122	24.575	2026-02-03 06:16:05.103+00	t
7126	23.825	2026-02-03 06:16:17.241+00	t
7131	23.325	2026-02-03 06:16:32.417+00	t
7136	23.325	2026-02-03 06:16:47.592+00	t
7141	23.35	2026-02-03 06:17:02.767+00	t
7145	23.35	2026-02-03 06:17:14.907+00	t
7150	23.35	2026-02-03 06:17:30.081+00	t
7155	23.35	2026-02-03 06:17:45.255+00	t
7160	23.35	2026-02-03 06:18:00.43+00	t
7164	23.35	2026-02-03 06:18:12.57+00	t
7169	23.6	2026-02-03 06:18:27.745+00	t
7174	23.6	2026-02-03 06:18:42.919+00	t
7179	23.6	2026-02-03 06:18:58.094+00	t
7183	23.85	2026-02-03 06:19:10.235+00	t
7188	23.85	2026-02-03 06:19:25.364+00	t
7193	23.35	2026-02-03 06:19:40.538+00	t
7198	23.375	2026-02-03 06:19:55.713+00	t
7202	23.375	2026-02-03 06:20:07.853+00	t
7207	23.375	2026-02-03 06:20:23.028+00	t
7212	23.85	2026-02-03 06:20:38.202+00	t
7217	23.375	2026-02-03 06:20:53.377+00	t
7226	23.375	2026-02-03 06:21:20.691+00	t
7231	23.375	2026-02-03 06:21:35.867+00	t
7236	23.375	2026-02-03 06:21:51.042+00	t
7241	23.375	2026-02-03 06:22:06.216+00	t
7245	23.375	2026-02-03 06:22:18.356+00	t
7250	23.375	2026-02-03 06:22:33.533+00	t
7255	23.375	2026-02-03 06:22:48.709+00	t
7260	23.375	2026-02-03 06:23:03.882+00	t
7264	23.4	2026-02-03 06:23:16.022+00	t
7267	23.4	2026-02-03 06:23:25.128+00	t
7272	23.375	2026-02-03 06:23:40.303+00	t
7277	23.375	2026-02-03 06:23:55.478+00	t
7281	23.875	2026-02-03 06:24:07.618+00	t
7286	23.375	2026-02-03 06:24:22.793+00	t
7291	23.4	2026-02-03 06:24:37.968+00	t
7296	23.4	2026-02-03 06:24:53.142+00	t
7305	23.4	2026-02-03 06:25:20.457+00	t
7310	23.4	2026-02-03 06:25:35.632+00	t
7315	23.4	2026-02-03 06:25:50.807+00	t
7320	23.4	2026-02-03 06:26:05.982+00	t
7324	23.4	2026-02-03 06:26:18.121+00	t
6529	22.375	2026-02-03 05:13:51.767+00	t
6532	22.375	2026-02-03 05:14:00.872+00	t
6538	22.15	2026-02-03 05:14:19.021+00	t
6542	21.9	2026-02-03 05:14:31.162+00	t
6545	21.9	2026-02-03 05:14:40.225+00	t
6548	22.4	2026-02-03 05:14:49.293+00	t
6554	22.4	2026-02-03 05:15:07.443+00	t
6558	22.4	2026-02-03 05:15:19.591+00	t
6562	22.4	2026-02-03 05:15:31.737+00	t
6566	22.4	2026-02-03 05:15:43.882+00	t
6573	22.4	2026-02-03 05:16:05.137+00	t
6577	22.4	2026-02-03 05:16:17.285+00	t
6581	22.4	2026-02-03 05:18:30.792+00	t
6587	22.4	2026-02-03 05:18:49.002+00	t
6590	21.925	2026-02-03 05:18:58.106+00	t
6595	22.5	2026-02-03 05:49:09.646+00	t
6601	22.5	2026-02-03 05:49:27.81+00	t
6606	22.5	2026-02-03 05:49:43.026+00	t
6611	22.75	2026-02-03 05:49:58.247+00	t
6615	22.525	2026-02-03 05:50:13.467+00	t
6620	22.525	2026-02-03 05:50:35.974+00	t
6625	22.525	2026-02-03 05:50:51.099+00	t
6629	23.025	2026-02-03 05:51:03.235+00	t
6634	22.775	2026-02-03 05:51:18.405+00	t
6639	23.025	2026-02-03 05:51:33.575+00	t
6644	22.525	2026-02-03 05:51:48.743+00	t
6653	22.55	2026-02-03 05:52:16.058+00	t
6658	22.8	2026-02-03 05:52:31.21+00	t
6663	22.8	2026-02-03 05:52:46.313+00	t
6665	22.8	2026-02-03 05:52:52.383+00	t
6669	22.55	2026-02-03 05:53:04.474+00	t
6674	22.55	2026-02-03 05:53:19.704+00	t
6679	22.8	2026-02-03 05:53:34.934+00	t
6684	22.8	2026-02-03 05:53:50.17+00	t
6693	22.8	2026-02-03 05:54:17.587+00	t
6698	22.8	2026-02-03 05:54:32.816+00	t
6703	22.825	2026-02-03 05:54:48.047+00	t
6712	22.825	2026-02-03 05:55:15.456+00	t
6717	22.825	2026-02-03 05:55:37.718+00	t
6722	22.825	2026-02-03 05:55:52.892+00	t
6726	22.825	2026-02-03 05:56:05.033+00	t
6731	22.825	2026-02-03 05:56:20.206+00	t
6736	22.825	2026-02-03 05:56:35.381+00	t
6741	22.85	2026-02-03 05:56:50.557+00	t
6750	22.85	2026-02-03 05:57:17.828+00	t
6754	22.6	2026-02-03 05:57:29.925+00	t
6759	22.85	2026-02-03 05:57:45.055+00	t
6764	22.85	2026-02-03 05:58:00.135+00	t
6768	22.85	2026-02-03 05:58:12.228+00	t
6773	22.6	2026-02-03 05:58:27.36+00	t
6778	22.6	2026-02-03 05:58:42.49+00	t
6783	22.6	2026-02-03 05:58:57.638+00	t
6787	22.6	2026-02-03 05:59:09.712+00	t
6792	22.6	2026-02-03 05:59:24.865+00	t
6796	22.6	2026-02-03 05:59:36.958+00	t
6801	22.85	2026-02-03 05:59:52.084+00	t
6805	22.85	2026-02-03 06:00:04.224+00	t
6810	22.85	2026-02-03 06:00:19.35+00	t
6815	23.35	2026-02-03 06:00:34.477+00	t
6820	23.1	2026-02-03 06:00:49.604+00	t
6829	22.6	2026-02-03 06:01:16.87+00	t
6834	23.1	2026-02-03 06:01:32.046+00	t
6839	23.1	2026-02-03 06:01:47.174+00	t
6844	22.85	2026-02-03 06:02:02.349+00	t
6848	22.6	2026-02-03 06:02:14.487+00	t
6853	22.85	2026-02-03 06:02:29.613+00	t
6858	22.625	2026-02-03 06:02:44.789+00	t
6863	22.625	2026-02-03 06:02:59.964+00	t
6867	22.625	2026-02-03 06:03:12.103+00	t
6872	22.65	2026-02-03 06:03:27.278+00	t
6877	22.65	2026-02-03 06:03:42.404+00	t
6882	23.15	2026-02-03 06:03:57.529+00	t
6886	22.9	2026-02-03 06:04:09.621+00	t
6891	22.65	2026-02-03 06:04:24.749+00	t
6896	22.9	2026-02-03 06:04:39.875+00	t
6901	22.65	2026-02-03 06:04:55.051+00	t
6905	22.9	2026-02-03 06:05:07.141+00	t
6910	22.925	2026-02-03 06:05:22.271+00	t
6915	23.425	2026-02-03 06:05:37.438+00	t
6920	22.925	2026-02-03 06:05:52.615+00	t
6924	22.675	2026-02-03 06:06:04.754+00	t
6929	22.925	2026-02-03 06:06:19.929+00	t
6934	22.925	2026-02-03 06:06:35.104+00	t
6939	23.45	2026-02-03 06:06:50.275+00	t
7161	23.6	2026-02-03 06:18:03.465+00	t
7165	23.35	2026-02-03 06:18:15.605+00	t
7170	23.6	2026-02-03 06:18:30.78+00	t
7175	23.6	2026-02-03 06:18:45.956+00	t
7180	23.35	2026-02-03 06:19:01.128+00	t
7184	23.35	2026-02-03 06:19:13.271+00	t
7189	23.85	2026-02-03 06:19:28.398+00	t
7194	23.35	2026-02-03 06:19:43.573+00	t
7199	23.375	2026-02-03 06:19:58.747+00	t
7203	23.875	2026-02-03 06:20:10.887+00	t
7208	23.625	2026-02-03 06:20:26.062+00	t
7213	23.35	2026-02-03 06:20:41.237+00	t
7218	23.375	2026-02-03 06:20:56.413+00	t
7222	23.375	2026-02-03 06:21:08.551+00	t
7227	23.375	2026-02-03 06:21:23.727+00	t
7232	23.375	2026-02-03 06:21:38.902+00	t
7237	23.375	2026-02-03 06:21:54.077+00	t
7246	23.375	2026-02-03 06:22:21.392+00	t
7251	23.375	2026-02-03 06:22:36.567+00	t
7256	23.375	2026-02-03 06:22:51.743+00	t
7261	23.375	2026-02-03 06:23:06.918+00	t
7268	23.375	2026-02-03 06:23:28.163+00	t
7273	23.375	2026-02-03 06:23:43.339+00	t
7278	23.875	2026-02-03 06:23:58.513+00	t
7282	23.375	2026-02-03 06:24:10.653+00	t
7287	23.375	2026-02-03 06:24:25.828+00	t
7292	23.4	2026-02-03 06:24:41.003+00	t
7297	23.4	2026-02-03 06:24:56.177+00	t
7301	23.875	2026-02-03 06:25:08.317+00	t
7306	23.4	2026-02-03 06:25:23.492+00	t
7311	23.4	2026-02-03 06:25:38.667+00	t
7316	23.4	2026-02-03 06:25:53.841+00	t
7325	23.4	2026-02-03 06:26:21.155+00	t
7330	23.4	2026-02-03 06:26:36.331+00	t
7335	23.9	2026-02-03 06:26:51.506+00	t
7340	23.9	2026-02-03 06:27:06.681+00	t
7344	23.4	2026-02-03 06:27:18.82+00	t
7349	23.4	2026-02-03 06:27:33.995+00	t
7354	23.4	2026-02-03 06:27:49.17+00	t
7359	23.925	2026-02-03 06:28:04.345+00	t
7363	23.675	2026-02-03 06:28:16.485+00	t
7368	22.925	2026-02-03 06:28:31.659+00	t
7373	23.4	2026-02-03 06:28:46.834+00	t
7378	23.4	2026-02-03 06:29:02.009+00	t
7382	23.9	2026-02-03 06:29:14.149+00	t
7387	23.4	2026-02-03 06:29:29.324+00	t
7392	23.4	2026-02-03 06:29:44.499+00	t
7397	23.65	2026-02-03 06:29:59.673+00	t
7401	23.4	2026-02-03 06:30:11.814+00	t
7406	23.4	2026-02-03 06:30:26.988+00	t
7411	23.65	2026-02-03 06:30:42.164+00	t
7416	23.4	2026-02-03 06:30:57.338+00	t
6530	22.375	2026-02-03 05:13:54.803+00	t
6535	21.875	2026-02-03 05:14:09.956+00	t
6539	21.9	2026-02-03 05:14:22.057+00	t
6550	22.4	2026-02-03 05:14:55.349+00	t
6553	22.4	2026-02-03 05:15:04.406+00	t
6557	22.4	2026-02-03 05:15:16.553+00	t
6561	22.4	2026-02-03 05:15:28.7+00	t
6565	22.4	2026-02-03 05:15:40.846+00	t
6569	22.4	2026-02-03 05:15:52.992+00	t
6572	22.4	2026-02-03 05:16:02.1+00	t
6576	22.4	2026-02-03 05:16:14.248+00	t
6579	22.4	2026-02-03 05:16:23.378+00	t
6583	22.4	2026-02-03 05:18:36.857+00	t
6586	21.9	2026-02-03 05:18:45.967+00	t
6589	22.425	2026-02-03 05:18:55.086+00	t
6599	22.5	2026-02-03 05:49:21.732+00	t
6604	22.5	2026-02-03 05:49:36.941+00	t
6609	22.5	2026-02-03 05:49:52.159+00	t
6614	22.525	2026-02-03 05:50:10.423+00	t
6619	22.525	2026-02-03 05:50:32.942+00	t
6626	23.025	2026-02-03 05:50:54.132+00	t
6630	23.025	2026-02-03 05:51:06.269+00	t
6635	23.025	2026-02-03 05:51:21.438+00	t
6640	23.025	2026-02-03 05:51:36.609+00	t
6645	22.525	2026-02-03 05:51:51.778+00	t
6649	22.55	2026-02-03 05:52:03.914+00	t
6654	23.8	2026-02-03 05:52:19.094+00	t
6659	22.55	2026-02-03 05:52:34.22+00	t
6666	22.55	2026-02-03 05:52:55.417+00	t
6670	22.55	2026-02-03 05:53:07.52+00	t
6675	22.55	2026-02-03 05:53:22.749+00	t
6680	22.8	2026-02-03 05:53:37.98+00	t
6685	22.8	2026-02-03 05:53:53.216+00	t
6689	22.8	2026-02-03 05:54:05.399+00	t
6694	22.8	2026-02-03 05:54:20.633+00	t
6699	22.8	2026-02-03 05:54:35.862+00	t
6704	22.825	2026-02-03 05:54:51.092+00	t
6708	22.825	2026-02-03 05:55:03.27+00	t
6713	22.825	2026-02-03 05:55:25.603+00	t
6718	22.825	2026-02-03 05:55:40.752+00	t
6723	22.825	2026-02-03 05:55:55.927+00	t
6727	22.825	2026-02-03 05:56:08.067+00	t
6732	22.825	2026-02-03 05:56:23.242+00	t
6737	22.825	2026-02-03 05:56:38.416+00	t
6742	22.85	2026-02-03 05:56:53.592+00	t
6746	22.85	2026-02-03 05:57:05.733+00	t
6751	22.85	2026-02-03 05:57:20.871+00	t
6756	22.85	2026-02-03 05:57:35.949+00	t
6761	22.6	2026-02-03 05:57:51.076+00	t
6765	22.85	2026-02-03 05:58:03.17+00	t
6770	22.85	2026-02-03 05:58:18.299+00	t
6775	22.6	2026-02-03 05:58:33.431+00	t
6779	22.85	2026-02-03 05:58:45.524+00	t
6784	22.85	2026-02-03 05:59:00.646+00	t
6788	22.6	2026-02-03 05:59:12.747+00	t
6793	22.6	2026-02-03 05:59:27.922+00	t
6798	22.85	2026-02-03 05:59:43.027+00	t
6803	22.6	2026-02-03 05:59:58.152+00	t
6807	22.85	2026-02-03 06:00:10.246+00	t
6812	23.35	2026-02-03 06:00:25.373+00	t
6817	23.1	2026-02-03 06:00:40.547+00	t
6822	23.35	2026-02-03 06:00:55.674+00	t
6826	23.35	2026-02-03 06:01:07.766+00	t
6831	22.6	2026-02-03 06:01:22.941+00	t
6836	23.35	2026-02-03 06:01:38.117+00	t
6841	23.35	2026-02-03 06:01:53.243+00	t
6845	22.85	2026-02-03 06:02:05.383+00	t
6850	22.625	2026-02-03 06:02:20.558+00	t
6855	22.875	2026-02-03 06:02:35.684+00	t
6860	22.875	2026-02-03 06:02:50.859+00	t
6869	22.875	2026-02-03 06:03:18.173+00	t
6874	22.9	2026-02-03 06:03:33.349+00	t
6879	22.9	2026-02-03 06:03:48.474+00	t
6884	22.9	2026-02-03 06:04:03.551+00	t
6888	22.9	2026-02-03 06:04:15.691+00	t
6893	22.65	2026-02-03 06:04:30.818+00	t
6898	22.9	2026-02-03 06:04:45.945+00	t
6903	22.65	2026-02-03 06:05:01.072+00	t
6907	22.925	2026-02-03 06:05:13.213+00	t
6912	22.925	2026-02-03 06:05:28.335+00	t
6917	22.925	2026-02-03 06:05:43.509+00	t
6922	22.925	2026-02-03 06:05:58.684+00	t
6926	23.425	2026-02-03 06:06:10.824+00	t
6931	22.675	2026-02-03 06:06:25.998+00	t
6936	23.425	2026-02-03 06:06:41.173+00	t
6941	23.45	2026-02-03 06:06:56.34+00	t
6945	24.2	2026-02-03 06:07:08.429+00	t
7186	23.35	2026-02-03 06:19:19.342+00	t
7191	23.35	2026-02-03 06:19:34.469+00	t
7196	23.35	2026-02-03 06:19:49.642+00	t
7201	23.375	2026-02-03 06:20:04.818+00	t
7205	23.375	2026-02-03 06:20:16.956+00	t
7210	23.875	2026-02-03 06:20:32.132+00	t
7215	23.375	2026-02-03 06:20:47.307+00	t
7220	23.375	2026-02-03 06:21:02.482+00	t
7224	23.375	2026-02-03 06:21:14.622+00	t
7229	23.375	2026-02-03 06:21:29.796+00	t
7234	23.375	2026-02-03 06:21:44.972+00	t
7239	23.375	2026-02-03 06:22:00.147+00	t
7243	23.375	2026-02-03 06:22:12.287+00	t
7248	23.375	2026-02-03 06:22:27.462+00	t
7253	23.375	2026-02-03 06:22:42.638+00	t
7258	23.375	2026-02-03 06:22:57.812+00	t
7262	23.375	2026-02-03 06:23:09.953+00	t
7269	23.375	2026-02-03 06:23:31.199+00	t
7274	23.375	2026-02-03 06:23:46.373+00	t
7279	23.375	2026-02-03 06:24:01.548+00	t
7283	23.375	2026-02-03 06:24:13.687+00	t
7288	23.375	2026-02-03 06:24:28.862+00	t
7293	23.375	2026-02-03 06:24:44.038+00	t
7298	23.375	2026-02-03 06:24:59.212+00	t
7302	23.4	2026-02-03 06:25:11.352+00	t
7307	23.4	2026-02-03 06:25:26.526+00	t
7312	23.4	2026-02-03 06:25:41.702+00	t
7317	23.375	2026-02-03 06:25:56.877+00	t
7321	23.4	2026-02-03 06:26:09.017+00	t
7326	23.9	2026-02-03 06:26:24.191+00	t
7331	23.4	2026-02-03 06:26:39.366+00	t
7336	23.9	2026-02-03 06:26:54.541+00	t
7345	23.4	2026-02-03 06:27:21.856+00	t
7350	23.4	2026-02-03 06:27:37.03+00	t
7355	23.4	2026-02-03 06:27:52.205+00	t
7360	23.65	2026-02-03 06:28:07.38+00	t
7364	23.4	2026-02-03 06:28:19.52+00	t
7369	23.425	2026-02-03 06:28:34.695+00	t
7374	23.4	2026-02-03 06:28:49.87+00	t
7379	23.4	2026-02-03 06:29:05.043+00	t
7383	23.4	2026-02-03 06:29:17.185+00	t
7388	23.65	2026-02-03 06:29:32.359+00	t
7393	23.4	2026-02-03 06:29:47.535+00	t
7398	23.4	2026-02-03 06:30:02.708+00	t
7402	23.65	2026-02-03 06:30:14.849+00	t
7407	23.4	2026-02-03 06:30:30.024+00	t
7412	23.65	2026-02-03 06:30:45.199+00	t
7417	23.65	2026-02-03 06:31:00.374+00	t
7421	23.65	2026-02-03 06:31:12.513+00	t
6533	22.625	2026-02-03 05:14:03.93+00	t
6536	22.375	2026-02-03 05:14:13.014+00	t
6540	22.15	2026-02-03 05:14:25.093+00	t
6544	22.4	2026-02-03 05:14:37.23+00	t
6546	21.9	2026-02-03 05:14:43.271+00	t
6549	22.4	2026-02-03 05:14:52.335+00	t
6551	22.4	2026-02-03 05:14:58.378+00	t
6555	22.4	2026-02-03 05:15:10.48+00	t
6559	22.4	2026-02-03 05:15:22.627+00	t
6563	22.4	2026-02-03 05:15:34.774+00	t
6567	22.4	2026-02-03 05:15:46.918+00	t
6570	22.4	2026-02-03 05:15:56.028+00	t
6574	22.4	2026-02-03 05:16:08.175+00	t
6578	22.4	2026-02-03 05:16:20.321+00	t
6580	22.4	2026-02-03 05:18:27.757+00	t
6584	22.4	2026-02-03 05:18:39.962+00	t
6588	21.925	2026-02-03 05:18:52.037+00	t
6591	22.175	2026-02-03 05:19:01.097+00	t
6596	22.5	2026-02-03 05:49:12.679+00	t
6597	22.5	2026-02-03 05:49:15.73+00	t
6598	22.5	2026-02-03 05:49:18.742+00	t
6602	22.5	2026-02-03 05:49:30.856+00	t
6603	22.5	2026-02-03 05:49:33.899+00	t
6607	22.5	2026-02-03 05:49:46.072+00	t
6608	22.5	2026-02-03 05:49:49.112+00	t
6612	22.775	2026-02-03 05:50:04.334+00	t
6613	23.025	2026-02-03 05:50:07.376+00	t
6616	22.525	2026-02-03 05:50:16.508+00	t
6618	22.525	2026-02-03 05:50:29.91+00	t
6621	22.525	2026-02-03 05:50:39.011+00	t
6622	22.775	2026-02-03 05:50:42.058+00	t
6624	22.775	2026-02-03 05:50:48.065+00	t
6627	22.775	2026-02-03 05:50:57.168+00	t
6631	23.025	2026-02-03 05:51:09.303+00	t
6633	23.025	2026-02-03 05:51:15.371+00	t
6636	23.025	2026-02-03 05:51:24.473+00	t
6638	22.775	2026-02-03 05:51:30.54+00	t
6641	23.025	2026-02-03 05:51:39.642+00	t
6643	23.275	2026-02-03 05:51:45.709+00	t
6646	22.8	2026-02-03 05:51:54.812+00	t
6648	22.55	2026-02-03 05:52:00.88+00	t
6650	23.3	2026-02-03 05:52:06.952+00	t
6652	23.3	2026-02-03 05:52:13.023+00	t
6655	22.8	2026-02-03 05:52:22.129+00	t
6657	22.55	2026-02-03 05:52:28.175+00	t
6660	22.8	2026-02-03 05:52:37.255+00	t
6662	22.55	2026-02-03 05:52:43.326+00	t
6664	22.55	2026-02-03 05:52:49.348+00	t
6667	22.8	2026-02-03 05:52:58.452+00	t
6671	22.55	2026-02-03 05:53:10.566+00	t
6673	23.3	2026-02-03 05:53:16.659+00	t
6676	22.8	2026-02-03 05:53:25.796+00	t
6678	22.8	2026-02-03 05:53:31.888+00	t
6681	22.8	2026-02-03 05:53:41.028+00	t
6683	22.8	2026-02-03 05:53:47.123+00	t
6686	22.8	2026-02-03 05:53:56.261+00	t
6688	22.8	2026-02-03 05:54:02.353+00	t
6690	22.8	2026-02-03 05:54:08.446+00	t
6692	22.8	2026-02-03 05:54:14.54+00	t
6695	22.8	2026-02-03 05:54:23.678+00	t
6697	22.8	2026-02-03 05:54:29.77+00	t
6700	22.8	2026-02-03 05:54:38.908+00	t
6702	22.8	2026-02-03 05:54:45.001+00	t
6705	22.575	2026-02-03 05:54:54.132+00	t
6707	22.825	2026-02-03 05:55:00.225+00	t
6709	22.825	2026-02-03 05:55:06.316+00	t
6711	22.825	2026-02-03 05:55:12.41+00	t
6714	22.825	2026-02-03 05:55:28.638+00	t
6716	22.825	2026-02-03 05:55:34.726+00	t
6720	22.825	2026-02-03 05:55:46.823+00	t
6721	22.825	2026-02-03 05:55:49.858+00	t
6725	22.825	2026-02-03 05:56:01.996+00	t
6729	22.825	2026-02-03 05:56:14.137+00	t
6730	22.825	2026-02-03 05:56:17.172+00	t
6734	22.825	2026-02-03 05:56:29.311+00	t
6735	22.825	2026-02-03 05:56:32.347+00	t
6739	22.825	2026-02-03 05:56:44.488+00	t
6740	22.85	2026-02-03 05:56:47.522+00	t
6744	22.85	2026-02-03 05:56:59.663+00	t
6745	22.85	2026-02-03 05:57:02.698+00	t
6748	22.85	2026-02-03 05:57:11.802+00	t
6749	22.85	2026-02-03 05:57:14.793+00	t
6753	22.85	2026-02-03 05:57:26.889+00	t
6755	22.6	2026-02-03 05:57:32.961+00	t
6758	22.85	2026-02-03 05:57:42.02+00	t
6760	22.85	2026-02-03 05:57:48.091+00	t
6763	22.85	2026-02-03 05:57:57.15+00	t
6767	22.85	2026-02-03 05:58:09.192+00	t
6769	22.85	2026-02-03 05:58:15.263+00	t
6772	22.85	2026-02-03 05:58:24.373+00	t
6774	22.85	2026-02-03 05:58:30.397+00	t
6777	22.85	2026-02-03 05:58:39.498+00	t
6780	23.35	2026-02-03 05:58:48.561+00	t
6782	22.6	2026-02-03 05:58:54.582+00	t
6786	22.6	2026-02-03 05:59:06.677+00	t
6789	23.35	2026-02-03 05:59:15.802+00	t
6791	22.6	2026-02-03 05:59:21.83+00	t
6794	22.6	2026-02-03 05:59:30.888+00	t
6797	22.85	2026-02-03 05:59:39.992+00	t
6799	22.6	2026-02-03 05:59:46.061+00	t
6802	22.85	2026-02-03 05:59:55.118+00	t
6804	22.85	2026-02-03 06:00:01.188+00	t
6806	22.85	2026-02-03 06:00:07.21+00	t
6808	22.85	2026-02-03 06:00:13.28+00	t
6811	23.35	2026-02-03 06:00:22.386+00	t
6813	23.1	2026-02-03 06:00:28.408+00	t
6816	23.35	2026-02-03 06:00:37.512+00	t
6818	23.1	2026-02-03 06:00:43.534+00	t
6821	23.35	2026-02-03 06:00:52.638+00	t
6823	23.35	2026-02-03 06:00:58.709+00	t
6825	23.1	2026-02-03 06:01:04.731+00	t
6827	23.35	2026-02-03 06:01:10.8+00	t
6830	22.85	2026-02-03 06:01:19.905+00	t
6832	22.85	2026-02-03 06:01:25.976+00	t
6835	23.1	2026-02-03 06:01:35.082+00	t
6837	23.35	2026-02-03 06:01:41.104+00	t
6840	23.35	2026-02-03 06:01:50.208+00	t
6842	22.6	2026-02-03 06:01:56.278+00	t
6846	22.6	2026-02-03 06:02:08.418+00	t
6849	22.85	2026-02-03 06:02:17.522+00	t
6851	22.625	2026-02-03 06:02:23.545+00	t
6854	22.875	2026-02-03 06:02:32.648+00	t
6856	22.625	2026-02-03 06:02:38.719+00	t
6859	22.625	2026-02-03 06:02:47.824+00	t
6861	22.625	2026-02-03 06:02:53.894+00	t
6864	22.625	2026-02-03 06:03:03+00	t
6865	22.625	2026-02-03 06:03:06.034+00	t
6868	22.625	2026-02-03 06:03:15.139+00	t
6870	22.875	2026-02-03 06:03:21.209+00	t
6873	22.65	2026-02-03 06:03:30.313+00	t
6875	22.9	2026-02-03 06:03:36.335+00	t
6878	22.65	2026-02-03 06:03:45.438+00	t
6880	22.65	2026-02-03 06:03:51.46+00	t
6883	23.4	2026-02-03 06:04:00.565+00	t
6887	22.9	2026-02-03 06:04:12.656+00	t
6889	22.9	2026-02-03 06:04:18.727+00	t
6892	22.65	2026-02-03 06:04:27.784+00	t
6897	22.9	2026-02-03 06:04:42.91+00	t
6902	22.9	2026-02-03 06:04:58.037+00	t
6906	22.9	2026-02-03 06:05:10.177+00	t
6911	22.925	2026-02-03 06:05:25.305+00	t
6916	23.425	2026-02-03 06:05:40.471+00	t
6921	22.925	2026-02-03 06:05:55.65+00	t
6925	22.675	2026-02-03 06:06:07.789+00	t
6930	22.675	2026-02-03 06:06:22.963+00	t
6935	22.925	2026-02-03 06:06:38.138+00	t
6940	23.2	2026-02-03 06:06:53.307+00	t
6944	23.45	2026-02-03 06:07:05.448+00	t
7190	23.85	2026-02-03 06:19:31.433+00	t
7195	23.35	2026-02-03 06:19:46.608+00	t
7200	23.375	2026-02-03 06:20:01.784+00	t
7204	23.875	2026-02-03 06:20:13.922+00	t
7209	23.375	2026-02-03 06:20:29.098+00	t
7214	23.375	2026-02-03 06:20:44.271+00	t
7219	23.375	2026-02-03 06:20:59.448+00	t
7223	23.375	2026-02-03 06:21:11.586+00	t
7228	23.375	2026-02-03 06:21:26.762+00	t
7233	23.375	2026-02-03 06:21:41.936+00	t
7238	23.375	2026-02-03 06:21:57.112+00	t
7242	23.375	2026-02-03 06:22:09.251+00	t
7247	23.375	2026-02-03 06:22:24.426+00	t
7252	23.375	2026-02-03 06:22:39.602+00	t
7257	23.375	2026-02-03 06:22:54.778+00	t
7329	23.4	2026-02-03 06:26:33.297+00	t
7334	23.9	2026-02-03 06:26:48.47+00	t
7339	23.4	2026-02-03 06:27:03.646+00	t
7343	23.4	2026-02-03 06:27:15.785+00	t
7348	23.4	2026-02-03 06:27:30.961+00	t
7353	23.4	2026-02-03 06:27:46.135+00	t
7358	23.4	2026-02-03 06:28:01.31+00	t
7362	23.4	2026-02-03 06:28:13.45+00	t
7367	23.925	2026-02-03 06:28:28.624+00	t
7372	23.4	2026-02-03 06:28:43.799+00	t
7377	23.4	2026-02-03 06:28:58.974+00	t
7381	23.4	2026-02-03 06:29:11.115+00	t
7386	23.4	2026-02-03 06:29:26.289+00	t
7391	23.4	2026-02-03 06:29:41.463+00	t
7396	23.4	2026-02-03 06:29:56.638+00	t
7400	23.65	2026-02-03 06:30:08.779+00	t
7405	23.4	2026-02-03 06:30:23.954+00	t
7410	23.4	2026-02-03 06:30:39.128+00	t
7415	23.4	2026-02-03 06:30:54.302+00	t
7424	23.65	2026-02-03 06:31:21.618+00	t
7429	23.4	2026-02-03 06:31:36.794+00	t
7434	23.4	2026-02-03 06:31:51.967+00	t
7439	23.65	2026-02-03 06:32:07.142+00	t
7443	23.65	2026-02-03 06:32:19.283+00	t
7448	23.4	2026-02-03 06:32:34.458+00	t
7453	23.9	2026-02-03 06:32:49.633+00	t
7458	23.425	2026-02-03 06:33:04.806+00	t
7459	23.775	2026-02-03 07:18:30.815+00	t
7460	23.775	2026-02-03 07:18:33.849+00	t
7461	23.775	2026-02-03 07:18:36.902+00	t
7464	23.775	2026-02-03 07:18:45.945+00	t
7466	23.775	2026-02-03 07:18:52.017+00	t
7469	23.775	2026-02-03 07:19:01.077+00	t
7471	23.775	2026-02-03 07:19:07.147+00	t
7474	23.775	2026-02-03 07:19:16.205+00	t
7476	23.775	2026-02-03 07:19:22.279+00	t
7480	23.775	2026-02-03 07:19:34.425+00	t
7483	23.75	2026-02-03 07:19:43.484+00	t
7485	24.25	2026-02-03 07:19:49.555+00	t
7488	23.75	2026-02-03 07:19:58.612+00	t
7490	24.0	2026-02-03 07:20:04.684+00	t
7493	23.725	2026-02-03 07:20:13.792+00	t
7495	23.725	2026-02-03 07:20:19.816+00	t
7498	23.725	2026-02-03 07:20:28.923+00	t
7499	23.725	2026-02-03 07:20:31.958+00	t
7502	23.725	2026-02-03 07:20:41.018+00	t
7504	23.725	2026-02-03 07:20:47.089+00	t
7507	23.725	2026-02-03 07:20:56.15+00	t
7509	23.7	2026-02-03 07:21:02.221+00	t
7512	23.7	2026-02-03 07:21:11.328+00	t
7514	23.7	2026-02-03 07:21:17.35+00	t
7517	23.7	2026-02-03 07:21:26.456+00	t
7521	23.7	2026-02-03 07:21:38.551+00	t
7523	23.7	2026-02-03 07:21:49.845+00	t
7526	23.7	2026-02-03 07:21:56.716+00	t
7528	23.925	2026-02-03 07:22:02.789+00	t
7531	23.925	2026-02-03 07:22:11.847+00	t
7533	23.925	2026-02-03 07:22:17.918+00	t
7536	23.925	2026-02-03 07:22:27.025+00	t
7540	23.925	2026-02-03 07:22:39.119+00	t
7542	23.425	2026-02-03 07:22:45.19+00	t
7545	23.675	2026-02-03 07:22:54.263+00	t
7550	23.675	2026-02-03 07:23:09.403+00	t
7551	23.675	2026-02-03 07:23:12.369+00	t
7555	23.675	2026-02-03 07:23:24.512+00	t
7556	23.675	2026-02-03 07:23:27.5+00	t
7559	23.65	2026-02-03 07:23:42.654+00	t
7560	23.65	2026-02-03 07:23:45.706+00	t
7563	23.4	2026-02-03 07:23:54.766+00	t
7565	23.65	2026-02-03 07:24:00.832+00	t
7568	23.65	2026-02-03 07:24:09.932+00	t
7570	23.65	2026-02-03 07:24:15.997+00	t
7573	23.65	2026-02-03 07:24:25.096+00	t
7577	23.65	2026-02-03 07:24:37.227+00	t
7579	23.65	2026-02-03 07:24:43.292+00	t
7582	23.65	2026-02-03 07:24:52.39+00	t
7584	23.65	2026-02-03 07:24:58.455+00	t
7587	23.65	2026-02-03 07:25:07.558+00	t
7588	23.65	2026-02-03 07:25:10.587+00	t
7589	23.65	2026-02-03 07:25:13.619+00	t
7590	23.65	2026-02-03 07:25:16.65+00	t
7591	23.65	2026-02-03 07:25:19.685+00	t
7592	23.675	2026-02-03 07:25:22.719+00	t
7593	23.675	2026-02-03 07:25:25.752+00	t
7594	23.675	2026-02-03 07:25:28.786+00	t
7595	23.675	2026-02-03 07:25:31.82+00	t
7596	23.675	2026-02-03 07:25:34.855+00	t
7597	23.675	2026-02-03 07:25:37.889+00	t
7598	23.675	2026-02-03 07:25:40.923+00	t
7599	23.675	2026-02-03 07:25:43.956+00	t
7600	23.675	2026-02-03 07:25:46.99+00	t
7601	23.675	2026-02-03 07:25:50.025+00	t
7602	23.675	2026-02-03 07:25:53.059+00	t
7603	23.675	2026-02-03 07:25:56.094+00	t
7604	23.675	2026-02-03 07:25:59.127+00	t
7605	23.675	2026-02-03 07:26:02.161+00	t
7606	23.675	2026-02-03 07:26:05.194+00	t
7607	23.675	2026-02-03 07:26:08.23+00	t
7608	23.675	2026-02-03 07:26:11.264+00	t
7609	23.675	2026-02-03 07:26:14.298+00	t
7610	23.675	2026-02-03 07:26:17.332+00	t
7611	23.675	2026-02-03 07:26:20.365+00	t
7612	23.675	2026-02-03 07:26:23.4+00	t
7613	23.675	2026-02-03 07:26:26.435+00	t
7614	23.675	2026-02-03 07:26:29.468+00	t
7615	23.675	2026-02-03 07:26:32.503+00	t
7616	23.675	2026-02-03 07:26:35.536+00	t
7617	23.675	2026-02-03 07:26:38.57+00	t
7618	23.675	2026-02-03 07:26:41.605+00	t
6894	22.9	2026-02-03 06:04:33.853+00	t
6899	22.65	2026-02-03 06:04:48.979+00	t
6908	22.925	2026-02-03 06:05:16.201+00	t
6913	23.175	2026-02-03 06:05:31.369+00	t
6918	22.675	2026-02-03 06:05:46.544+00	t
6923	23.425	2026-02-03 06:06:01.72+00	t
6927	22.925	2026-02-03 06:06:13.859+00	t
6932	22.925	2026-02-03 06:06:29.034+00	t
6937	23.425	2026-02-03 06:06:44.203+00	t
6942	23.45	2026-02-03 06:06:59.374+00	t
6946	23.2	2026-02-03 06:07:11.463+00	t
7265	23.4	2026-02-03 06:23:19.057+00	t
7270	23.375	2026-02-03 06:23:34.233+00	t
7275	23.375	2026-02-03 06:23:49.409+00	t
7280	23.375	2026-02-03 06:24:04.583+00	t
7284	23.375	2026-02-03 06:24:16.723+00	t
7289	23.375	2026-02-03 06:24:31.897+00	t
7294	23.375	2026-02-03 06:24:47.073+00	t
7299	23.4	2026-02-03 06:25:02.248+00	t
7303	23.375	2026-02-03 06:25:14.388+00	t
7308	23.4	2026-02-03 06:25:29.562+00	t
7313	23.4	2026-02-03 06:25:44.736+00	t
7318	23.4	2026-02-03 06:25:59.911+00	t
7322	23.9	2026-02-03 06:26:12.052+00	t
7327	23.4	2026-02-03 06:26:27.227+00	t
7332	23.4	2026-02-03 06:26:42.4+00	t
7337	23.9	2026-02-03 06:26:57.575+00	t
7341	23.4	2026-02-03 06:27:09.716+00	t
7346	23.4	2026-02-03 06:27:24.89+00	t
7351	23.4	2026-02-03 06:27:40.065+00	t
7356	23.4	2026-02-03 06:27:55.24+00	t
7365	23.65	2026-02-03 06:28:22.555+00	t
7370	23.65	2026-02-03 06:28:37.729+00	t
7375	23.4	2026-02-03 06:28:52.905+00	t
7380	23.4	2026-02-03 06:29:08.079+00	t
7384	23.4	2026-02-03 06:29:20.219+00	t
7389	23.65	2026-02-03 06:29:35.394+00	t
7394	23.4	2026-02-03 06:29:50.569+00	t
7399	23.4	2026-02-03 06:30:05.744+00	t
7403	23.4	2026-02-03 06:30:17.884+00	t
7408	23.4	2026-02-03 06:30:33.058+00	t
7413	23.4	2026-02-03 06:30:48.233+00	t
7418	23.4	2026-02-03 06:31:03.408+00	t
7420	23.4	2026-02-03 06:31:09.478+00	t
7422	23.65	2026-02-03 06:31:15.547+00	t
7425	23.65	2026-02-03 06:31:24.654+00	t
7427	23.65	2026-02-03 06:31:30.722+00	t
7430	23.65	2026-02-03 06:31:39.828+00	t
7432	23.65	2026-02-03 06:31:45.898+00	t
7435	23.4	2026-02-03 06:31:55.003+00	t
7437	23.65	2026-02-03 06:32:01.074+00	t
7441	23.65	2026-02-03 06:32:13.213+00	t
7444	23.4	2026-02-03 06:32:22.318+00	t
7446	23.4	2026-02-03 06:32:28.388+00	t
7449	23.4	2026-02-03 06:32:37.492+00	t
7451	23.9	2026-02-03 06:32:43.562+00	t
7454	23.9	2026-02-03 06:32:52.667+00	t
7456	23.9	2026-02-03 06:32:58.737+00	t
7462	23.775	2026-02-03 07:18:39.914+00	t
7463	23.775	2026-02-03 07:18:42.909+00	t
7465	23.775	2026-02-03 07:18:48.981+00	t
7467	25.525	2026-02-03 07:18:55.054+00	t
7468	23.775	2026-02-03 07:18:58.04+00	t
7470	23.775	2026-02-03 07:19:04.112+00	t
7472	23.775	2026-02-03 07:19:10.183+00	t
7473	23.775	2026-02-03 07:19:13.219+00	t
7475	23.775	2026-02-03 07:19:19.242+00	t
7477	23.775	2026-02-03 07:19:25.315+00	t
7478	23.775	2026-02-03 07:19:28.352+00	t
7479	23.775	2026-02-03 07:19:31.388+00	t
7481	23.775	2026-02-03 07:19:37.412+00	t
7482	24.025	2026-02-03 07:19:40.448+00	t
7484	23.75	2026-02-03 07:19:46.519+00	t
7486	24.0	2026-02-03 07:19:52.59+00	t
7487	24.0	2026-02-03 07:19:55.626+00	t
7489	23.75	2026-02-03 07:20:01.648+00	t
7491	23.75	2026-02-03 07:20:07.719+00	t
7492	23.975	2026-02-03 07:20:10.755+00	t
7494	22.725	2026-02-03 07:20:16.779+00	t
7496	23.725	2026-02-03 07:20:22.851+00	t
7497	23.725	2026-02-03 07:20:25.887+00	t
7500	23.725	2026-02-03 07:20:34.995+00	t
7501	23.725	2026-02-03 07:20:37.982+00	t
7503	23.725	2026-02-03 07:20:44.053+00	t
7505	23.725	2026-02-03 07:20:50.126+00	t
7506	23.725	2026-02-03 07:20:53.113+00	t
7508	23.725	2026-02-03 07:20:59.185+00	t
7510	23.7	2026-02-03 07:21:05.256+00	t
7511	23.7	2026-02-03 07:21:08.292+00	t
7513	23.7	2026-02-03 07:21:14.314+00	t
7515	23.7	2026-02-03 07:21:20.385+00	t
7516	23.7	2026-02-03 07:21:23.421+00	t
7518	23.7	2026-02-03 07:21:29.492+00	t
7519	23.7	2026-02-03 07:21:32.479+00	t
7520	23.7	2026-02-03 07:21:35.515+00	t
7522	23.7	2026-02-03 07:21:41.586+00	t
7524	23.7	2026-02-03 07:21:50.693+00	t
7525	23.7	2026-02-03 07:21:53.68+00	t
7527	23.925	2026-02-03 07:21:59.753+00	t
7529	23.925	2026-02-03 07:22:05.824+00	t
7530	23.925	2026-02-03 07:22:08.86+00	t
7532	23.925	2026-02-03 07:22:14.883+00	t
7534	23.675	2026-02-03 07:22:20.954+00	t
7535	23.925	2026-02-03 07:22:23.989+00	t
7537	23.675	2026-02-03 07:22:30.061+00	t
7538	23.425	2026-02-03 07:22:33.097+00	t
7539	23.925	2026-02-03 07:22:36.084+00	t
7541	23.925	2026-02-03 07:22:42.155+00	t
7543	23.925	2026-02-03 07:22:48.227+00	t
7544	23.675	2026-02-03 07:22:51.213+00	t
7546	23.675	2026-02-03 07:22:57.275+00	t
7547	23.675	2026-02-03 07:23:00.274+00	t
7548	23.675	2026-02-03 07:23:03.309+00	t
7549	23.425	2026-02-03 07:23:06.345+00	t
7552	23.675	2026-02-03 07:23:15.404+00	t
7553	23.675	2026-02-03 07:23:18.44+00	t
7554	23.675	2026-02-03 07:23:21.477+00	t
7557	23.675	2026-02-03 07:23:36.589+00	t
7558	23.675	2026-02-03 07:23:39.623+00	t
7561	23.9	2026-02-03 07:23:48.699+00	t
7562	23.65	2026-02-03 07:23:51.733+00	t
7564	23.4	2026-02-03 07:23:57.799+00	t
7566	23.65	2026-02-03 07:24:03.865+00	t
7567	23.65	2026-02-03 07:24:06.897+00	t
7569	23.65	2026-02-03 07:24:12.964+00	t
7571	23.65	2026-02-03 07:24:19.029+00	t
7572	23.65	2026-02-03 07:24:22.062+00	t
7574	23.65	2026-02-03 07:24:28.128+00	t
7575	23.4	2026-02-03 07:24:31.16+00	t
7576	23.65	2026-02-03 07:24:34.193+00	t
7578	23.4	2026-02-03 07:24:40.259+00	t
7580	23.65	2026-02-03 07:24:46.324+00	t
7581	23.65	2026-02-03 07:24:49.357+00	t
7583	23.65	2026-02-03 07:24:55.423+00	t
7585	23.65	2026-02-03 07:25:01.488+00	t
7586	23.65	2026-02-03 07:25:04.521+00	t
7619	23.675	2026-02-03 07:26:44.639+00	t
7624	23.675	2026-02-03 07:26:59.809+00	t
7629	23.675	2026-02-03 07:27:14.981+00	t
7634	23.7	2026-02-03 07:27:30.151+00	t
7638	23.7	2026-02-03 07:27:42.285+00	t
7643	23.7	2026-02-03 07:27:57.456+00	t
7648	23.7	2026-02-03 07:28:12.625+00	t
7653	23.7	2026-02-03 07:28:27.795+00	t
7657	23.7	2026-02-03 07:28:39.931+00	t
7662	23.7	2026-02-03 07:28:55.1+00	t
7667	23.7	2026-02-03 07:29:10.269+00	t
7672	23.7	2026-02-03 07:29:25.441+00	t
7676	23.7	2026-02-03 07:29:37.577+00	t
7681	23.725	2026-02-03 07:29:52.747+00	t
7686	23.7	2026-02-03 07:30:07.916+00	t
7691	23.725	2026-02-03 07:30:23.087+00	t
7695	23.725	2026-02-03 07:30:35.222+00	t
7700	23.725	2026-02-03 07:30:50.393+00	t
7702	23.725	2026-02-03 07:30:56.46+00	t
7707	23.725	2026-02-03 07:31:11.632+00	t
7712	23.725	2026-02-03 07:31:26.802+00	t
7716	23.725	2026-02-03 07:31:38.938+00	t
7721	23.725	2026-02-03 07:31:54.109+00	t
7726	23.725	2026-02-03 07:32:09.279+00	t
7731	23.725	2026-02-03 07:32:24.45+00	t
7735	23.725	2026-02-03 07:32:36.585+00	t
7740	23.725	2026-02-03 07:32:51.754+00	t
7745	23.725	2026-02-03 07:33:06.925+00	t
7750	24.0	2026-02-03 07:33:22.102+00	t
7754	23.725	2026-02-03 07:33:34.171+00	t
7759	23.725	2026-02-03 07:33:49.339+00	t
7764	23.725	2026-02-03 07:34:04.51+00	t
7769	23.975	2026-02-03 07:34:19.68+00	t
7778	23.725	2026-02-03 07:34:46.987+00	t
7783	23.725	2026-02-03 07:35:02.159+00	t
7788	23.725	2026-02-03 07:35:17.329+00	t
7797	23.725	2026-02-03 07:35:44.634+00	t
7802	23.75	2026-02-03 07:35:59.804+00	t
7807	23.75	2026-02-03 07:36:14.975+00	t
7812	23.75	2026-02-03 07:36:30.144+00	t
7816	23.75	2026-02-03 07:36:42.281+00	t
7821	23.75	2026-02-03 07:36:57.449+00	t
7826	23.75	2026-02-03 07:37:12.62+00	t
7831	23.75	2026-02-03 07:37:27.789+00	t
7835	23.75	2026-02-03 07:37:39.926+00	t
7837	23.75	2026-02-03 07:37:45.993+00	t
7842	23.75	2026-02-03 07:38:01.163+00	t
7847	23.75	2026-02-03 07:38:16.333+00	t
7852	23.75	2026-02-03 07:38:31.503+00	t
7856	23.75	2026-02-03 07:38:43.638+00	t
7860	23.75	2026-02-03 07:38:55.774+00	t
7865	23.75	2026-02-03 07:39:10.944+00	t
7877	23.75	2026-02-03 07:39:47.352+00	t
7882	23.775	2026-02-03 07:40:02.522+00	t
7887	23.75	2026-02-03 07:40:17.696+00	t
7892	23.75	2026-02-03 07:40:32.87+00	t
7896	23.775	2026-02-03 07:40:44.962+00	t
7901	23.775	2026-02-03 07:41:00.137+00	t
7906	23.775	2026-02-03 07:41:15.312+00	t
7911	23.75	2026-02-03 07:41:30.44+00	t
7915	23.775	2026-02-03 07:41:42.58+00	t
7921	23.775	2026-02-03 07:42:00.791+00	t
7926	23.775	2026-02-03 07:42:15.965+00	t
7931	23.775	2026-02-03 07:42:31.141+00	t
7935	23.775	2026-02-03 07:42:43.279+00	t
7940	23.775	2026-02-03 07:42:58.455+00	t
7945	23.775	2026-02-03 07:43:13.63+00	t
7950	23.775	2026-02-03 07:43:28.805+00	t
7954	23.775	2026-02-03 07:43:40.896+00	t
7959	23.775	2026-02-03 07:43:56.07+00	t
7964	23.775	2026-02-03 07:44:11.245+00	t
7969	23.775	2026-02-03 07:44:26.422+00	t
7973	23.775	2026-02-03 07:44:38.563+00	t
7978	23.775	2026-02-03 07:44:53.739+00	t
7983	23.775	2026-02-03 07:45:08.865+00	t
7988	23.775	2026-02-03 07:45:23.991+00	t
7992	23.775	2026-02-03 07:45:36.131+00	t
7997	23.775	2026-02-03 07:45:51.307+00	t
8002	23.775	2026-02-03 07:46:06.484+00	t
8007	23.775	2026-02-03 07:46:21.659+00	t
8016	23.775	2026-02-03 07:46:48.879+00	t
8021	23.775	2026-02-03 07:47:04.004+00	t
8026	23.775	2026-02-03 07:47:19.131+00	t
8031	23.775	2026-02-03 07:47:34.305+00	t
8035	23.775	2026-02-03 07:47:46.396+00	t
8040	23.775	2026-02-03 07:48:01.522+00	t
8045	23.775	2026-02-03 07:48:16.65+00	t
10330	22.2	2026-02-03 11:36:13.336+00	t
10334	22.2	2026-02-03 11:36:25.387+00	t
10339	22.2	2026-02-03 11:36:40.425+00	t
10344	22.2	2026-02-03 11:36:55.513+00	t
10349	22.175	2026-02-03 11:37:10.598+00	t
10353	22.2	2026-02-03 11:37:22.721+00	t
10358	22.2	2026-02-03 11:37:37.807+00	t
10363	22.2	2026-02-03 11:37:52.893+00	t
10368	22.2	2026-02-03 11:38:07.982+00	t
10372	22.2	2026-02-03 11:38:20.032+00	t
10377	22.2	2026-02-03 11:38:35.07+00	t
10382	22.2	2026-02-03 11:38:50.159+00	t
10387	22.175	2026-02-03 11:39:05.197+00	t
10396	22.2	2026-02-03 11:39:32.337+00	t
10401	22.2	2026-02-03 11:39:47.374+00	t
10406	22.2	2026-02-03 11:40:02.464+00	t
10411	22.175	2026-02-03 11:40:17.501+00	t
10415	22.2	2026-02-03 11:40:29.552+00	t
10417	22.2	2026-02-03 11:40:35.577+00	t
10422	22.175	2026-02-03 11:40:50.666+00	t
10427	22.175	2026-02-03 11:41:05.704+00	t
10436	22.175	2026-02-03 11:41:32.843+00	t
10441	22.2	2026-02-03 11:41:47.881+00	t
10446	22.175	2026-02-03 11:42:02.97+00	t
10451	22.2	2026-02-03 11:42:18.008+00	t
10455	22.175	2026-02-03 11:42:30.059+00	t
10460	22.175	2026-02-03 11:42:45.148+00	t
10465	22.175	2026-02-03 11:43:00.185+00	t
10470	22.175	2026-02-03 11:43:15.274+00	t
10474	22.175	2026-02-03 11:43:27.326+00	t
10479	22.175	2026-02-03 11:43:42.363+00	t
10484	22.175	2026-02-03 11:43:57.451+00	t
10489	22.175	2026-02-03 11:44:12.49+00	t
10493	22.175	2026-02-03 11:44:24.541+00	t
10498	22.175	2026-02-03 11:44:39.629+00	t
10503	22.175	2026-02-03 11:44:54.668+00	t
10508	21.7	2026-02-03 11:45:09.756+00	t
10512	22.2	2026-02-03 11:45:21.807+00	t
10517	22.2	2026-02-03 11:45:36.844+00	t
10522	22.175	2026-02-03 11:45:51.934+00	t
10527	22.175	2026-02-03 11:46:06.971+00	t
10536	22.175	2026-02-03 11:46:34.11+00	t
10541	22.175	2026-02-03 11:46:49.149+00	t
10546	22.175	2026-02-03 11:47:04.238+00	t
10551	22.175	2026-02-03 11:47:19.276+00	t
10555	22.175	2026-02-03 11:47:31.326+00	t
10560	22.175	2026-02-03 11:47:46.415+00	t
10565	22.175	2026-02-03 11:48:01.453+00	t
10570	22.175	2026-02-03 11:48:18.31+00	t
7620	23.675	2026-02-03 07:26:47.672+00	t
7625	23.675	2026-02-03 07:27:02.843+00	t
7630	23.675	2026-02-03 07:27:18.014+00	t
7639	23.7	2026-02-03 07:27:45.319+00	t
7644	23.7	2026-02-03 07:28:00.489+00	t
7649	23.7	2026-02-03 07:28:15.659+00	t
7654	23.7	2026-02-03 07:28:30.829+00	t
7658	23.7	2026-02-03 07:28:42.965+00	t
7663	23.7	2026-02-03 07:28:58.134+00	t
7668	23.7	2026-02-03 07:29:13.304+00	t
7673	23.7	2026-02-03 07:29:28.475+00	t
7677	23.7	2026-02-03 07:29:40.611+00	t
7682	23.7	2026-02-03 07:29:55.782+00	t
7687	23.7	2026-02-03 07:30:10.951+00	t
7692	23.725	2026-02-03 07:30:26.121+00	t
7696	23.725	2026-02-03 07:30:38.256+00	t
7704	23.725	2026-02-03 07:31:02.529+00	t
7709	23.725	2026-02-03 07:31:17.7+00	t
7718	23.725	2026-02-03 07:31:45.006+00	t
7723	23.725	2026-02-03 07:32:00.178+00	t
7728	23.725	2026-02-03 07:32:15.347+00	t
7733	23.725	2026-02-03 07:32:30.517+00	t
7737	23.725	2026-02-03 07:32:42.653+00	t
7742	23.75	2026-02-03 07:32:57.827+00	t
7747	23.725	2026-02-03 07:33:12.997+00	t
7752	23.75	2026-02-03 07:33:28.142+00	t
7756	23.975	2026-02-03 07:33:40.238+00	t
7761	23.725	2026-02-03 07:33:55.409+00	t
7766	23.725	2026-02-03 07:34:10.578+00	t
7771	23.725	2026-02-03 07:34:25.748+00	t
7775	23.725	2026-02-03 07:34:37.886+00	t
7780	23.725	2026-02-03 07:34:53.055+00	t
7785	23.725	2026-02-03 07:35:08.226+00	t
7790	23.725	2026-02-03 07:35:23.396+00	t
7794	23.725	2026-02-03 07:35:35.533+00	t
7799	23.725	2026-02-03 07:35:50.703+00	t
7804	23.75	2026-02-03 07:36:05.873+00	t
7809	23.75	2026-02-03 07:36:21.042+00	t
7813	23.75	2026-02-03 07:36:33.178+00	t
7818	23.75	2026-02-03 07:36:48.348+00	t
7823	23.75	2026-02-03 07:37:03.518+00	t
7828	23.75	2026-02-03 07:37:18.688+00	t
7839	23.75	2026-02-03 07:37:52.06+00	t
7844	23.75	2026-02-03 07:38:07.231+00	t
7849	23.75	2026-02-03 07:38:22.401+00	t
7853	23.75	2026-02-03 07:38:34.537+00	t
7857	23.75	2026-02-03 07:38:46.671+00	t
7862	23.75	2026-02-03 07:39:01.842+00	t
7867	23.75	2026-02-03 07:39:17.012+00	t
7869	23.75	2026-02-03 07:39:23.079+00	t
7873	23.75	2026-02-03 07:39:35.215+00	t
7878	23.75	2026-02-03 07:39:50.385+00	t
7883	23.75	2026-02-03 07:40:05.555+00	t
7888	23.75	2026-02-03 07:40:20.731+00	t
7897	23.775	2026-02-03 07:40:47.997+00	t
7902	23.775	2026-02-03 07:41:03.172+00	t
7907	23.775	2026-02-03 07:41:18.346+00	t
7912	23.75	2026-02-03 07:41:33.479+00	t
7916	23.775	2026-02-03 07:41:45.615+00	t
7922	23.775	2026-02-03 07:42:03.825+00	t
7927	23.775	2026-02-03 07:42:19+00	t
7936	23.775	2026-02-03 07:42:46.316+00	t
7941	23.775	2026-02-03 07:43:01.49+00	t
7946	23.775	2026-02-03 07:43:16.665+00	t
7951	23.775	2026-02-03 07:43:31.84+00	t
7955	23.775	2026-02-03 07:43:43.931+00	t
7960	23.775	2026-02-03 07:43:59.107+00	t
7965	23.775	2026-02-03 07:44:14.28+00	t
7970	23.775	2026-02-03 07:44:29.457+00	t
7974	23.775	2026-02-03 07:44:41.598+00	t
7979	23.775	2026-02-03 07:44:56.775+00	t
7984	23.775	2026-02-03 07:45:11.852+00	t
7989	23.775	2026-02-03 07:45:27.026+00	t
7993	23.775	2026-02-03 07:45:39.166+00	t
7998	23.775	2026-02-03 07:45:54.343+00	t
8003	23.775	2026-02-03 07:46:09.519+00	t
8008	23.775	2026-02-03 07:46:24.646+00	t
8012	23.775	2026-02-03 07:46:36.787+00	t
8017	23.775	2026-02-03 07:46:51.913+00	t
8022	23.775	2026-02-03 07:47:07.039+00	t
8027	23.775	2026-02-03 07:47:22.166+00	t
8036	23.775	2026-02-03 07:47:49.431+00	t
8041	23.775	2026-02-03 07:48:04.558+00	t
10337	22.175	2026-02-03 11:36:34.399+00	t
10342	22.2	2026-02-03 11:36:49.488+00	t
10347	22.175	2026-02-03 11:37:04.549+00	t
10356	22.2	2026-02-03 11:37:31.783+00	t
10361	22.2	2026-02-03 11:37:46.868+00	t
10366	22.2	2026-02-03 11:38:01.956+00	t
10371	22.2	2026-02-03 11:38:16.995+00	t
10375	22.2	2026-02-03 11:38:29.046+00	t
10380	22.2	2026-02-03 11:38:44.134+00	t
10385	22.2	2026-02-03 11:38:59.171+00	t
10390	22.175	2026-02-03 11:39:14.261+00	t
10394	22.2	2026-02-03 11:39:26.312+00	t
10399	22.2	2026-02-03 11:39:41.349+00	t
10404	22.2	2026-02-03 11:39:56.437+00	t
10409	22.2	2026-02-03 11:40:11.476+00	t
10413	22.175	2026-02-03 11:40:23.527+00	t
10421	22.2	2026-02-03 11:40:47.628+00	t
10426	22.175	2026-02-03 11:41:02.717+00	t
10431	22.175	2026-02-03 11:41:17.755+00	t
10435	21.675	2026-02-03 11:41:29.806+00	t
10440	22.2	2026-02-03 11:41:44.894+00	t
10445	22.175	2026-02-03 11:41:59.933+00	t
10450	22.2	2026-02-03 11:42:15.021+00	t
10454	22.2	2026-02-03 11:42:27.072+00	t
10459	22.175	2026-02-03 11:42:42.109+00	t
10464	22.175	2026-02-03 11:42:57.199+00	t
10469	22.175	2026-02-03 11:43:12.236+00	t
10473	22.175	2026-02-03 11:43:24.287+00	t
10478	22.175	2026-02-03 11:43:39.375+00	t
10483	22.175	2026-02-03 11:43:54.414+00	t
10488	22.175	2026-02-03 11:44:09.502+00	t
10492	22.175	2026-02-03 11:44:21.553+00	t
10497	22.175	2026-02-03 11:44:36.591+00	t
10502	22.175	2026-02-03 11:44:51.68+00	t
10507	22.2	2026-02-03 11:45:06.717+00	t
10516	22.175	2026-02-03 11:45:33.857+00	t
10521	22.175	2026-02-03 11:45:48.895+00	t
10526	22.2	2026-02-03 11:46:03.984+00	t
10531	22.2	2026-02-03 11:46:19.022+00	t
10535	22.175	2026-02-03 11:46:31.073+00	t
10540	22.175	2026-02-03 11:46:46.161+00	t
10545	22.175	2026-02-03 11:47:01.199+00	t
10550	22.175	2026-02-03 11:47:16.288+00	t
10554	22.175	2026-02-03 11:47:28.339+00	t
10559	22.175	2026-02-03 11:47:43.377+00	t
10564	22.175	2026-02-03 11:47:58.465+00	t
10569	22.175	2026-02-03 11:48:13.504+00	t
10573	22.175	2026-02-03 11:48:25.555+00	t
10578	22.175	2026-02-03 11:48:40.643+00	t
10583	22.175	2026-02-03 11:48:55.681+00	t
10588	22.175	2026-02-03 11:49:10.77+00	t
10592	22.175	2026-02-03 11:49:22.821+00	t
10597	22.175	2026-02-03 11:49:37.858+00	t
7621	23.675	2026-02-03 07:26:50.707+00	t
7626	23.675	2026-02-03 07:27:05.877+00	t
7631	23.675	2026-02-03 07:27:21.048+00	t
7635	23.7	2026-02-03 07:27:33.184+00	t
7640	23.7	2026-02-03 07:27:48.354+00	t
7645	23.7	2026-02-03 07:28:03.523+00	t
7650	23.7	2026-02-03 07:28:18.693+00	t
7659	23.7	2026-02-03 07:28:45.999+00	t
7664	23.7	2026-02-03 07:29:01.169+00	t
7669	23.7	2026-02-03 07:29:16.338+00	t
7674	23.7	2026-02-03 07:29:31.508+00	t
7678	23.7	2026-02-03 07:29:43.646+00	t
7683	23.7	2026-02-03 07:29:58.815+00	t
7688	23.7	2026-02-03 07:30:13.985+00	t
7693	23.725	2026-02-03 07:30:29.155+00	t
7697	23.725	2026-02-03 07:30:41.29+00	t
7703	23.725	2026-02-03 07:30:59.495+00	t
7708	23.725	2026-02-03 07:31:14.665+00	t
7713	23.725	2026-02-03 07:31:29.835+00	t
7717	23.725	2026-02-03 07:31:41.973+00	t
7722	23.725	2026-02-03 07:31:57.143+00	t
7727	23.725	2026-02-03 07:32:12.312+00	t
7732	23.725	2026-02-03 07:32:27.483+00	t
7736	23.725	2026-02-03 07:32:39.62+00	t
7741	23.75	2026-02-03 07:32:54.79+00	t
7746	23.75	2026-02-03 07:33:09.958+00	t
7751	24.0	2026-02-03 07:33:25.132+00	t
7755	23.975	2026-02-03 07:33:37.206+00	t
7760	23.725	2026-02-03 07:33:52.373+00	t
7765	23.725	2026-02-03 07:34:07.544+00	t
7770	23.725	2026-02-03 07:34:22.714+00	t
7774	23.725	2026-02-03 07:34:34.851+00	t
7779	23.725	2026-02-03 07:34:50.022+00	t
7784	23.725	2026-02-03 07:35:05.193+00	t
7789	23.725	2026-02-03 07:35:20.363+00	t
7793	23.725	2026-02-03 07:35:32.5+00	t
7798	23.725	2026-02-03 07:35:47.669+00	t
7803	23.75	2026-02-03 07:36:02.837+00	t
7808	23.75	2026-02-03 07:36:18.008+00	t
7817	23.75	2026-02-03 07:36:45.315+00	t
7822	23.75	2026-02-03 07:37:00.484+00	t
7827	23.75	2026-02-03 07:37:15.653+00	t
7832	23.75	2026-02-03 07:37:30.823+00	t
7838	23.75	2026-02-03 07:37:49.026+00	t
7843	23.75	2026-02-03 07:38:04.197+00	t
7848	23.75	2026-02-03 07:38:19.366+00	t
7861	23.75	2026-02-03 07:38:58.809+00	t
7866	23.75	2026-02-03 07:39:13.977+00	t
7872	23.75	2026-02-03 07:39:32.182+00	t
7876	23.75	2026-02-03 07:39:44.318+00	t
7881	23.775	2026-02-03 07:39:59.487+00	t
7886	23.75	2026-02-03 07:40:14.657+00	t
7891	23.75	2026-02-03 07:40:29.835+00	t
7895	23.775	2026-02-03 07:40:41.926+00	t
7900	23.775	2026-02-03 07:40:57.102+00	t
7905	23.775	2026-02-03 07:41:12.276+00	t
7910	23.75	2026-02-03 07:41:27.453+00	t
7914	23.775	2026-02-03 07:41:39.544+00	t
7919	23.775	2026-02-03 07:41:54.721+00	t
7920	23.775	2026-02-03 07:41:57.755+00	t
7925	23.775	2026-02-03 07:42:12.93+00	t
7930	23.775	2026-02-03 07:42:28.106+00	t
7934	23.775	2026-02-03 07:42:40.244+00	t
7939	23.775	2026-02-03 07:42:55.42+00	t
7944	23.775	2026-02-03 07:43:10.594+00	t
7949	23.775	2026-02-03 07:43:25.77+00	t
7953	23.775	2026-02-03 07:43:37.91+00	t
7958	23.775	2026-02-03 07:43:53.036+00	t
7963	23.775	2026-02-03 07:44:08.211+00	t
7968	23.775	2026-02-03 07:44:23.387+00	t
7972	23.775	2026-02-03 07:44:35.528+00	t
7977	23.775	2026-02-03 07:44:50.703+00	t
7982	23.775	2026-02-03 07:45:05.83+00	t
7987	23.775	2026-02-03 07:45:20.957+00	t
7996	23.775	2026-02-03 07:45:48.272+00	t
8001	23.775	2026-02-03 07:46:03.448+00	t
8006	23.775	2026-02-03 07:46:18.624+00	t
8011	23.775	2026-02-03 07:46:33.752+00	t
8015	23.775	2026-02-03 07:46:45.893+00	t
8020	23.775	2026-02-03 07:47:00.97+00	t
8025	23.775	2026-02-03 07:47:16.096+00	t
8030	23.775	2026-02-03 07:47:31.27+00	t
8034	23.775	2026-02-03 07:47:43.361+00	t
8039	23.8	2026-02-03 07:47:58.486+00	t
8044	23.775	2026-02-03 07:48:13.615+00	t
10574	22.175	2026-02-03 11:48:28.592+00	t
10579	22.175	2026-02-03 11:48:43.63+00	t
10584	22.175	2026-02-03 11:48:58.719+00	t
10589	22.175	2026-02-03 11:49:13.757+00	t
10593	22.175	2026-02-03 11:49:25.807+00	t
10598	22.175	2026-02-03 11:49:40.896+00	t
10603	22.175	2026-02-03 11:49:55.934+00	t
10608	22.175	2026-02-03 11:50:11.024+00	t
10612	22.175	2026-02-03 11:50:23.073+00	t
10617	22.175	2026-02-03 11:50:38.112+00	t
10622	22.175	2026-02-03 11:50:53.2+00	t
10627	22.175	2026-02-03 11:51:08.239+00	t
10631	22.175	2026-02-03 11:51:20.29+00	t
10636	22.175	2026-02-03 11:51:35.378+00	t
10641	22.175	2026-02-03 11:51:50.415+00	t
10646	22.175	2026-02-03 11:52:05.505+00	t
10655	22.175	2026-02-03 11:52:32.593+00	t
11118	22.725	2026-02-04 03:20:43.569+00	t
11131	22.725	2026-02-04 03:21:22.726+00	t
11132	22.725	2026-02-04 03:21:25.763+00	t
11135	22.725	2026-02-04 03:21:34.775+00	t
11144	22.75	2026-02-04 03:22:01.979+00	t
11146	22.75	2026-02-04 03:22:08.026+00	t
11151	22.75	2026-02-04 03:22:23.133+00	t
11160	22.75	2026-02-04 03:22:50.333+00	t
11165	22.75	2026-02-04 03:23:05.437+00	t
11170	22.75	2026-02-04 03:23:20.544+00	t
11174	22.75	2026-02-04 03:23:32.638+00	t
11179	22.775	2026-02-04 03:23:47.745+00	t
11184	22.775	2026-02-04 03:24:02.875+00	t
11189	22.775	2026-02-04 03:24:17.982+00	t
11193	22.775	2026-02-04 03:24:30.075+00	t
11198	23.025	2026-02-04 03:24:45.181+00	t
11203	22.775	2026-02-04 03:25:00.287+00	t
11208	23.025	2026-02-04 03:25:15.394+00	t
11217	22.8	2026-02-04 03:25:42.621+00	t
11222	22.8	2026-02-04 03:25:57.804+00	t
11227	23.05	2026-02-04 03:26:12.889+00	t
11232	23.05	2026-02-04 03:26:27.971+00	t
11236	23.05	2026-02-04 03:26:40.017+00	t
11241	23.05	2026-02-04 03:26:55.151+00	t
11246	23.05	2026-02-04 03:27:10.233+00	t
11251	23.075	2026-02-04 03:27:25.317+00	t
11255	23.075	2026-02-04 03:27:37.366+00	t
11260	23.075	2026-02-04 03:27:52.474+00	t
11265	23.075	2026-02-04 03:28:07.533+00	t
11270	23.075	2026-02-04 03:28:22.643+00	t
11274	23.075	2026-02-04 03:28:34.691+00	t
11279	23.1	2026-02-04 03:28:49.775+00	t
11284	23.075	2026-02-04 03:29:04.81+00	t
11289	23.1	2026-02-04 03:29:19.896+00	t
7622	23.675	2026-02-03 07:26:53.741+00	t
7627	23.675	2026-02-03 07:27:08.912+00	t
7632	23.675	2026-02-03 07:27:24.081+00	t
7636	23.7	2026-02-03 07:27:36.218+00	t
7641	23.7	2026-02-03 07:27:51.387+00	t
7646	23.7	2026-02-03 07:28:06.557+00	t
7651	23.7	2026-02-03 07:28:21.727+00	t
7655	23.7	2026-02-03 07:28:33.862+00	t
7660	23.7	2026-02-03 07:28:49.033+00	t
7665	23.7	2026-02-03 07:29:04.202+00	t
7670	23.7	2026-02-03 07:29:19.373+00	t
7679	23.7	2026-02-03 07:29:46.679+00	t
7684	23.725	2026-02-03 07:30:01.849+00	t
7689	23.7	2026-02-03 07:30:17.02+00	t
7694	23.725	2026-02-03 07:30:32.189+00	t
7698	23.725	2026-02-03 07:30:44.325+00	t
7705	23.725	2026-02-03 07:31:05.564+00	t
7710	23.725	2026-02-03 07:31:20.734+00	t
7714	23.725	2026-02-03 07:31:32.87+00	t
7719	23.725	2026-02-03 07:31:48.04+00	t
7724	23.725	2026-02-03 07:32:03.211+00	t
7729	23.725	2026-02-03 07:32:18.381+00	t
7738	23.75	2026-02-03 07:32:45.687+00	t
7743	23.975	2026-02-03 07:33:00.858+00	t
7748	23.75	2026-02-03 07:33:16.028+00	t
7758	23.725	2026-02-03 07:33:46.306+00	t
7763	23.75	2026-02-03 07:34:01.477+00	t
7768	23.725	2026-02-03 07:34:16.647+00	t
7773	23.725	2026-02-03 07:34:31.817+00	t
7777	23.725	2026-02-03 07:34:43.954+00	t
7782	23.725	2026-02-03 07:34:59.124+00	t
7787	23.725	2026-02-03 07:35:14.294+00	t
7792	23.725	2026-02-03 07:35:29.464+00	t
7796	23.75	2026-02-03 07:35:41.6+00	t
7801	23.725	2026-02-03 07:35:56.77+00	t
7806	23.75	2026-02-03 07:36:11.94+00	t
7811	23.75	2026-02-03 07:36:27.11+00	t
7815	23.75	2026-02-03 07:36:39.245+00	t
7820	23.75	2026-02-03 07:36:54.415+00	t
7825	23.75	2026-02-03 07:37:09.586+00	t
7830	23.75	2026-02-03 07:37:24.755+00	t
7834	23.75	2026-02-03 07:37:36.892+00	t
7836	23.75	2026-02-03 07:37:42.959+00	t
7841	23.75	2026-02-03 07:37:58.129+00	t
7846	23.75	2026-02-03 07:38:13.299+00	t
7851	23.75	2026-02-03 07:38:28.468+00	t
7855	23.75	2026-02-03 07:38:40.604+00	t
7859	23.75	2026-02-03 07:38:52.74+00	t
7864	23.75	2026-02-03 07:39:07.91+00	t
7871	23.75	2026-02-03 07:39:29.148+00	t
7875	23.75	2026-02-03 07:39:41.283+00	t
7880	23.775	2026-02-03 07:39:56.453+00	t
7885	23.75	2026-02-03 07:40:11.622+00	t
7890	23.75	2026-02-03 07:40:26.801+00	t
7894	23.75	2026-02-03 07:40:38.892+00	t
7899	23.775	2026-02-03 07:40:54.067+00	t
7904	23.775	2026-02-03 07:41:09.241+00	t
7909	23.75	2026-02-03 07:41:24.418+00	t
7913	23.75	2026-02-03 07:41:36.51+00	t
7918	23.775	2026-02-03 07:41:51.686+00	t
7923	23.775	2026-02-03 07:42:06.86+00	t
7928	23.775	2026-02-03 07:42:22.035+00	t
7932	23.775	2026-02-03 07:42:34.175+00	t
7937	23.775	2026-02-03 07:42:49.35+00	t
7942	23.775	2026-02-03 07:43:04.525+00	t
7947	23.775	2026-02-03 07:43:19.699+00	t
7956	23.775	2026-02-03 07:43:46.965+00	t
7961	23.775	2026-02-03 07:44:02.141+00	t
7966	23.775	2026-02-03 07:44:17.316+00	t
7971	23.775	2026-02-03 07:44:32.493+00	t
7975	23.775	2026-02-03 07:44:44.634+00	t
7980	23.775	2026-02-03 07:44:59.761+00	t
7985	23.775	2026-02-03 07:45:14.886+00	t
7990	23.775	2026-02-03 07:45:30.061+00	t
7994	23.775	2026-02-03 07:45:42.202+00	t
7999	23.775	2026-02-03 07:45:57.378+00	t
8004	23.775	2026-02-03 07:46:12.554+00	t
8009	23.775	2026-02-03 07:46:27.682+00	t
8013	23.775	2026-02-03 07:46:39.821+00	t
8018	23.775	2026-02-03 07:46:54.948+00	t
8023	23.775	2026-02-03 07:47:10.073+00	t
8028	23.775	2026-02-03 07:47:25.2+00	t
8032	23.775	2026-02-03 07:47:37.292+00	t
8037	23.775	2026-02-03 07:47:52.418+00	t
8042	23.775	2026-02-03 07:48:07.544+00	t
10587	22.175	2026-02-03 11:49:07.731+00	t
10591	22.175	2026-02-03 11:49:19.782+00	t
10596	22.175	2026-02-03 11:49:34.87+00	t
10601	22.175	2026-02-03 11:49:49.909+00	t
10606	22.175	2026-02-03 11:50:04.997+00	t
10615	22.175	2026-02-03 11:50:32.087+00	t
10620	22.175	2026-02-03 11:50:47.176+00	t
10625	22.175	2026-02-03 11:51:02.213+00	t
10630	21.675	2026-02-03 11:51:17.302+00	t
10634	22.175	2026-02-03 11:51:29.353+00	t
10639	22.175	2026-02-03 11:51:44.39+00	t
10644	21.675	2026-02-03 11:51:59.479+00	t
10649	22.175	2026-02-03 11:52:14.517+00	t
10653	22.175	2026-02-03 11:52:26.568+00	t
11119	22.725	2026-02-04 03:20:46.581+00	t
11120	22.725	2026-02-04 03:20:49.617+00	t
11122	22.725	2026-02-04 03:20:55.643+00	t
11125	22.725	2026-02-04 03:21:04.654+00	t
11130	22.725	2026-02-04 03:21:19.739+00	t
11140	22.725	2026-02-04 03:21:49.932+00	t
11142	22.725	2026-02-04 03:21:55.932+00	t
11153	22.75	2026-02-04 03:22:29.18+00	t
11155	22.75	2026-02-04 03:22:35.226+00	t
11161	22.75	2026-02-04 03:22:53.344+00	t
11166	22.75	2026-02-04 03:23:08.473+00	t
11171	22.775	2026-02-04 03:23:23.58+00	t
11175	22.775	2026-02-04 03:23:35.674+00	t
11180	22.775	2026-02-04 03:23:50.782+00	t
11185	22.775	2026-02-04 03:24:05.886+00	t
11190	22.775	2026-02-04 03:24:20.992+00	t
11194	22.775	2026-02-04 03:24:33.086+00	t
11199	22.775	2026-02-04 03:24:48.193+00	t
11209	23.025	2026-02-04 03:25:18.43+00	t
11213	22.8	2026-02-04 03:25:30.524+00	t
11218	22.8	2026-02-04 03:25:45.658+00	t
11223	22.8	2026-02-04 03:26:00.791+00	t
11228	23.05	2026-02-04 03:26:15.925+00	t
11237	22.8	2026-02-04 03:26:43.054+00	t
11242	23.05	2026-02-04 03:26:58.137+00	t
11247	23.05	2026-02-04 03:27:13.271+00	t
11252	23.075	2026-02-04 03:27:28.354+00	t
11256	23.075	2026-02-04 03:27:40.377+00	t
11261	23.075	2026-02-04 03:27:55.486+00	t
11266	23.075	2026-02-04 03:28:10.545+00	t
11271	23.075	2026-02-04 03:28:25.631+00	t
11275	23.075	2026-02-04 03:28:37.727+00	t
11280	23.075	2026-02-04 03:28:52.763+00	t
11285	23.1	2026-02-04 03:29:07.847+00	t
11290	23.1	2026-02-04 03:29:22.884+00	t
11294	23.1	2026-02-04 03:29:34.931+00	t
11299	23.1	2026-02-04 03:29:50.04+00	t
7623	23.675	2026-02-03 07:26:56.776+00	t
7628	23.675	2026-02-03 07:27:11.946+00	t
7633	23.7	2026-02-03 07:27:27.116+00	t
7637	23.7	2026-02-03 07:27:39.251+00	t
7642	23.7	2026-02-03 07:27:54.422+00	t
7647	23.7	2026-02-03 07:28:09.591+00	t
7652	23.7	2026-02-03 07:28:24.762+00	t
7656	23.7	2026-02-03 07:28:36.896+00	t
7661	23.7	2026-02-03 07:28:52.067+00	t
7666	23.7	2026-02-03 07:29:07.236+00	t
7671	23.7	2026-02-03 07:29:22.407+00	t
7675	23.7	2026-02-03 07:29:34.543+00	t
7680	23.725	2026-02-03 07:29:49.713+00	t
7685	23.7	2026-02-03 07:30:04.883+00	t
7690	23.7	2026-02-03 07:30:20.054+00	t
7699	23.725	2026-02-03 07:30:47.359+00	t
7701	23.725	2026-02-03 07:30:53.427+00	t
7706	23.725	2026-02-03 07:31:08.598+00	t
7711	23.725	2026-02-03 07:31:23.768+00	t
7715	23.725	2026-02-03 07:31:35.905+00	t
7720	23.725	2026-02-03 07:31:51.075+00	t
7725	23.75	2026-02-03 07:32:06.245+00	t
7730	23.725	2026-02-03 07:32:21.415+00	t
7734	23.725	2026-02-03 07:32:33.55+00	t
7739	23.725	2026-02-03 07:32:48.721+00	t
7744	23.75	2026-02-03 07:33:03.891+00	t
7749	24.0	2026-02-03 07:33:19.066+00	t
7753	23.75	2026-02-03 07:33:31.136+00	t
7757	23.725	2026-02-03 07:33:43.272+00	t
7762	23.725	2026-02-03 07:33:58.442+00	t
7767	23.725	2026-02-03 07:34:13.613+00	t
7772	23.725	2026-02-03 07:34:28.783+00	t
7776	23.725	2026-02-03 07:34:40.919+00	t
7781	23.725	2026-02-03 07:34:56.09+00	t
7786	23.725	2026-02-03 07:35:11.26+00	t
7791	23.725	2026-02-03 07:35:26.431+00	t
7795	23.75	2026-02-03 07:35:38.567+00	t
7800	23.725	2026-02-03 07:35:53.737+00	t
7805	23.75	2026-02-03 07:36:08.907+00	t
7810	23.75	2026-02-03 07:36:24.076+00	t
7814	23.75	2026-02-03 07:36:36.212+00	t
7819	23.75	2026-02-03 07:36:51.381+00	t
7824	23.75	2026-02-03 07:37:06.551+00	t
7829	23.75	2026-02-03 07:37:21.721+00	t
7833	23.75	2026-02-03 07:37:33.856+00	t
7840	23.75	2026-02-03 07:37:55.096+00	t
7845	23.75	2026-02-03 07:38:10.264+00	t
7850	23.75	2026-02-03 07:38:25.434+00	t
7854	23.75	2026-02-03 07:38:37.57+00	t
7858	24.0	2026-02-03 07:38:49.707+00	t
7863	23.75	2026-02-03 07:39:04.876+00	t
7868	23.75	2026-02-03 07:39:20.046+00	t
7870	23.75	2026-02-03 07:39:26.115+00	t
7874	23.75	2026-02-03 07:39:38.249+00	t
7879	23.775	2026-02-03 07:39:53.42+00	t
7884	23.75	2026-02-03 07:40:08.589+00	t
7889	23.75	2026-02-03 07:40:23.766+00	t
7893	23.75	2026-02-03 07:40:35.905+00	t
7898	23.775	2026-02-03 07:40:51.031+00	t
7903	23.775	2026-02-03 07:41:06.206+00	t
7908	23.75	2026-02-03 07:41:21.382+00	t
7917	23.775	2026-02-03 07:41:48.649+00	t
7924	23.775	2026-02-03 07:42:09.896+00	t
7929	23.775	2026-02-03 07:42:25.069+00	t
7933	23.775	2026-02-03 07:42:37.21+00	t
7938	23.775	2026-02-03 07:42:52.385+00	t
7943	23.775	2026-02-03 07:43:07.56+00	t
7948	23.775	2026-02-03 07:43:22.736+00	t
7952	23.775	2026-02-03 07:43:34.874+00	t
7957	23.775	2026-02-03 07:43:50.001+00	t
7962	23.775	2026-02-03 07:44:05.176+00	t
7967	23.775	2026-02-03 07:44:20.352+00	t
7976	23.775	2026-02-03 07:44:47.668+00	t
7981	23.775	2026-02-03 07:45:02.795+00	t
7986	23.775	2026-02-03 07:45:17.921+00	t
7991	23.775	2026-02-03 07:45:33.097+00	t
7995	23.775	2026-02-03 07:45:45.236+00	t
8000	23.775	2026-02-03 07:46:00.413+00	t
8005	23.775	2026-02-03 07:46:15.588+00	t
8010	23.775	2026-02-03 07:46:30.716+00	t
8014	23.775	2026-02-03 07:46:42.857+00	t
8019	23.775	2026-02-03 07:46:57.983+00	t
8024	23.775	2026-02-03 07:47:13.109+00	t
8029	23.775	2026-02-03 07:47:28.235+00	t
8033	23.775	2026-02-03 07:47:40.326+00	t
8038	23.8	2026-02-03 07:47:55.452+00	t
8043	23.775	2026-02-03 07:48:10.58+00	t
8046	23.775	2026-02-03 07:48:19.685+00	t
8047	23.775	2026-02-03 07:48:22.719+00	t
8048	23.775	2026-02-03 07:48:25.754+00	t
8049	23.775	2026-02-03 07:48:28.789+00	t
8050	23.775	2026-02-03 07:48:31.824+00	t
8051	23.775	2026-02-03 07:48:34.86+00	t
8052	23.775	2026-02-03 07:48:37.894+00	t
8053	23.775	2026-02-03 07:48:40.929+00	t
8054	23.775	2026-02-03 07:48:43.963+00	t
8055	23.775	2026-02-03 07:48:47+00	t
8056	23.775	2026-02-03 07:48:50.035+00	t
8057	23.775	2026-02-03 07:48:53.069+00	t
8058	23.775	2026-02-03 07:48:56.104+00	t
8059	23.775	2026-02-03 07:48:59.138+00	t
8060	23.775	2026-02-03 07:49:02.173+00	t
8061	23.775	2026-02-03 07:49:05.209+00	t
8062	23.775	2026-02-03 07:49:08.195+00	t
8063	23.775	2026-02-03 07:49:11.23+00	t
8064	23.775	2026-02-03 07:49:14.264+00	t
8065	23.8	2026-02-03 07:49:17.3+00	t
8066	23.8	2026-02-03 07:49:20.286+00	t
8067	23.775	2026-02-03 07:49:23.322+00	t
8068	23.775	2026-02-03 07:49:26.356+00	t
8069	23.775	2026-02-03 07:49:29.391+00	t
8070	23.775	2026-02-03 07:49:32.427+00	t
8071	23.775	2026-02-03 07:49:35.462+00	t
8072	23.775	2026-02-03 07:49:38.449+00	t
8073	23.775	2026-02-03 07:49:41.484+00	t
8074	23.775	2026-02-03 07:49:44.519+00	t
8075	23.775	2026-02-03 07:49:47.555+00	t
8076	23.775	2026-02-03 07:49:50.589+00	t
8077	23.775	2026-02-03 07:49:53.624+00	t
8078	23.775	2026-02-03 07:49:56.658+00	t
8079	23.775	2026-02-03 07:49:59.695+00	t
8080	23.775	2026-02-03 07:50:02.68+00	t
8081	23.775	2026-02-03 07:50:05.715+00	t
8082	23.775	2026-02-03 07:50:08.749+00	t
8083	23.775	2026-02-03 07:50:11.785+00	t
8084	23.775	2026-02-03 07:50:14.773+00	t
8085	23.775	2026-02-03 07:50:17.807+00	t
8086	23.775	2026-02-03 07:50:20.842+00	t
8087	23.775	2026-02-03 07:50:23.876+00	t
8088	23.8	2026-02-03 07:50:26.912+00	t
8089	23.8	2026-02-03 07:50:29.898+00	t
8090	23.775	2026-02-03 07:50:32.934+00	t
8091	23.775	2026-02-03 07:50:35.968+00	t
8092	23.775	2026-02-03 07:50:39.003+00	t
8093	23.8	2026-02-03 07:50:42.039+00	t
8094	23.775	2026-02-03 07:51:18.365+00	t
8095	23.8	2026-02-03 07:51:21.4+00	t
8098	24.05	2026-02-03 07:52:58.247+00	t
10602	22.175	2026-02-03 11:49:52.947+00	t
10607	22.175	2026-02-03 11:50:07.985+00	t
10611	21.675	2026-02-03 11:50:20.036+00	t
10616	22.175	2026-02-03 11:50:35.124+00	t
10621	22.175	2026-02-03 11:50:50.163+00	t
10626	22.175	2026-02-03 11:51:05.251+00	t
10635	22.175	2026-02-03 11:51:32.34+00	t
10640	22.175	2026-02-03 11:51:47.429+00	t
10645	22.175	2026-02-03 11:52:02.466+00	t
10650	21.675	2026-02-03 11:52:17.556+00	t
10654	22.175	2026-02-03 11:52:29.606+00	t
11210	23.025	2026-02-04 03:25:21.44+00	t
11214	22.8	2026-02-04 03:25:33.56+00	t
11219	23.05	2026-02-04 03:25:48.694+00	t
11224	22.8	2026-02-04 03:26:03.829+00	t
11229	22.8	2026-02-04 03:26:18.912+00	t
11233	23.05	2026-02-04 03:26:31.008+00	t
11238	23.05	2026-02-04 03:26:46.09+00	t
11243	23.05	2026-02-04 03:27:01.173+00	t
11248	23.05	2026-02-04 03:27:16.256+00	t
11257	23.075	2026-02-04 03:27:43.413+00	t
11262	23.075	2026-02-04 03:27:58.497+00	t
11267	23.075	2026-02-04 03:28:13.583+00	t
11272	23.075	2026-02-04 03:28:28.643+00	t
11276	23.075	2026-02-04 03:28:40.715+00	t
11281	23.1	2026-02-04 03:28:55.774+00	t
11286	23.1	2026-02-04 03:29:10.835+00	t
11291	23.1	2026-02-04 03:29:25.921+00	t
11295	23.1	2026-02-04 03:29:37.969+00	t
11300	23.1	2026-02-04 03:29:53.077+00	t
11305	23.1	2026-02-04 03:30:08.114+00	t
11310	23.1	2026-02-04 03:30:23.201+00	t
11314	23.1	2026-02-04 03:30:35.25+00	t
11319	23.125	2026-02-04 03:30:50.284+00	t
11324	23.125	2026-02-04 03:31:05.369+00	t
11329	23.125	2026-02-04 03:31:20.505+00	t
11333	23.125	2026-02-04 03:31:32.551+00	t
11338	23.125	2026-02-04 03:31:47.586+00	t
11343	23.125	2026-02-04 03:32:02.67+00	t
11348	23.125	2026-02-04 03:32:17.727+00	t
11352	23.125	2026-02-04 03:32:29.874+00	t
11357	23.125	2026-02-04 03:32:44.959+00	t
11362	23.125	2026-02-04 03:33:00.04+00	t
11367	23.125	2026-02-04 03:33:15.126+00	t
11376	23.15	2026-02-04 03:33:42.285+00	t
11381	23.4	2026-02-04 03:33:57.37+00	t
11386	23.4	2026-02-04 03:34:12.457+00	t
11391	23.4	2026-02-04 03:34:27.593+00	t
11395	23.4	2026-02-04 03:34:39.644+00	t
11400	23.425	2026-02-04 03:34:54.682+00	t
11405	23.425	2026-02-04 03:35:09.77+00	t
11410	23.175	2026-02-04 03:35:24.834+00	t
11414	23.425	2026-02-04 03:35:36.856+00	t
11419	23.675	2026-02-04 03:35:51.945+00	t
11424	23.425	2026-02-04 03:36:07.055+00	t
11429	23.175	2026-02-04 03:36:22.141+00	t
11433	23.425	2026-02-04 03:36:34.191+00	t
11438	23.675	2026-02-04 03:36:49.28+00	t
11443	23.675	2026-02-04 03:37:04.318+00	t
11448	23.7	2026-02-04 03:37:19.409+00	t
11452	23.45	2026-02-04 03:37:31.458+00	t
11457	23.7	2026-02-04 03:37:46.592+00	t
11462	23.45	2026-02-04 03:38:01.679+00	t
11467	23.7	2026-02-04 03:38:16.814+00	t
11476	23.7	2026-02-04 03:38:44.095+00	t
11481	23.45	2026-02-04 03:38:59.182+00	t
11486	23.7	2026-02-04 03:39:14.268+00	t
11491	23.7	2026-02-04 03:39:29.404+00	t
11495	23.7	2026-02-04 03:39:41.452+00	t
11500	23.7	2026-02-04 03:39:56.588+00	t
11505	23.725	2026-02-04 03:40:11.674+00	t
11510	23.725	2026-02-04 03:40:26.808+00	t
11514	23.725	2026-02-04 03:40:38.906+00	t
11519	23.725	2026-02-04 03:40:54.042+00	t
11524	23.725	2026-02-04 03:41:09.129+00	t
11529	23.725	2026-02-04 03:41:24.168+00	t
11533	23.725	2026-02-04 03:41:36.218+00	t
11538	23.725	2026-02-04 03:41:51.353+00	t
11543	23.725	2026-02-04 03:42:06.487+00	t
11548	23.725	2026-02-04 03:42:21.671+00	t
11552	23.725	2026-02-04 03:42:33.769+00	t
11557	23.725	2026-02-04 03:42:48.905+00	t
11562	23.725	2026-02-04 03:43:03.99+00	t
11567	23.725	2026-02-04 03:43:19.124+00	t
11576	23.75	2026-02-04 03:43:46.302+00	t
11581	24.0	2026-02-04 03:44:01.433+00	t
11586	23.75	2026-02-04 03:44:16.516+00	t
11595	24.0	2026-02-04 03:44:43.694+00	t
11600	23.75	2026-02-04 03:44:58.801+00	t
11605	24.0	2026-02-04 03:45:13.883+00	t
11610	24.0	2026-02-04 03:45:28.992+00	t
11614	23.75	2026-02-04 03:45:41.085+00	t
11617	24.0	2026-02-04 03:45:50.143+00	t
11619	24.0	2026-02-04 03:45:56.215+00	t
11622	24.0	2026-02-04 03:46:05.273+00	t
11624	23.75	2026-02-04 03:46:11.296+00	t
11627	23.75	2026-02-04 03:46:20.354+00	t
11629	23.75	2026-02-04 03:46:26.427+00	t
11631	23.775	2026-02-04 03:46:32.451+00	t
11633	24.025	2026-02-04 03:46:38.474+00	t
11636	24.025	2026-02-04 03:46:47.533+00	t
11638	23.775	2026-02-04 03:46:53.557+00	t
11641	24.025	2026-02-04 03:47:02.666+00	t
11643	24.025	2026-02-04 03:47:08.692+00	t
11646	24.0	2026-02-04 03:47:17.754+00	t
11648	24.025	2026-02-04 03:47:23.802+00	t
11652	23.775	2026-02-04 03:47:35.9+00	t
11655	24.025	2026-02-04 03:47:44.963+00	t
11657	24.025	2026-02-04 03:47:50.989+00	t
11660	24.025	2026-02-04 03:48:00.026+00	t
11662	23.775	2026-02-04 03:48:06.101+00	t
11665	24.025	2026-02-04 03:48:15.212+00	t
11667	24.025	2026-02-04 03:48:21.236+00	t
11670	23.775	2026-02-04 03:48:30.3+00	t
11671	23.775	2026-02-04 03:48:33.286+00	t
11676	23.775	2026-02-04 03:48:48.348+00	t
11677	24.025	2026-02-04 03:48:51.385+00	t
11681	23.775	2026-02-04 03:49:03.484+00	t
11682	24.025	2026-02-04 03:49:06.521+00	t
11686	24.025	2026-02-04 03:49:18.617+00	t
11687	24.025	2026-02-04 03:49:21.653+00	t
11691	24.025	2026-02-04 03:49:33.747+00	t
11695	24.3	2026-02-04 03:49:45.82+00	t
11696	24.05	2026-02-04 03:49:48.856+00	t
11700	24.05	2026-02-04 03:50:00.951+00	t
11701	24.3	2026-02-04 03:50:03.938+00	t
11705	24.025	2026-02-04 03:50:16.084+00	t
11706	24.025	2026-02-04 03:50:19.121+00	t
11710	24.05	2026-02-04 03:50:31.219+00	t
11714	24.3	2026-02-04 03:50:43.366+00	t
11715	24.05	2026-02-04 03:50:46.352+00	t
11719	24.3	2026-02-04 03:50:58.4+00	t
11720	24.05	2026-02-04 03:51:01.437+00	t
11724	24.05	2026-02-04 03:51:13.581+00	t
8096	24.05	2026-02-03 07:52:52.195+00	t
8097	24.05	2026-02-03 07:52:55.201+00	t
10604	22.175	2026-02-03 11:49:58.972+00	t
10609	22.175	2026-02-03 11:50:14.01+00	t
10613	22.175	2026-02-03 11:50:26.061+00	t
10618	22.175	2026-02-03 11:50:41.151+00	t
10623	22.175	2026-02-03 11:50:56.188+00	t
10628	22.175	2026-02-03 11:51:11.276+00	t
10632	22.175	2026-02-03 11:51:23.327+00	t
10637	22.175	2026-02-03 11:51:38.365+00	t
10642	22.175	2026-02-03 11:51:53.454+00	t
10647	22.175	2026-02-03 11:52:08.492+00	t
10651	22.175	2026-02-03 11:52:20.542+00	t
11278	23.1	2026-02-04 03:28:46.738+00	t
11283	23.075	2026-02-04 03:29:01.799+00	t
11288	23.1	2026-02-04 03:29:16.859+00	t
11292	23.1	2026-02-04 03:29:28.908+00	t
11297	23.6	2026-02-04 03:29:43.967+00	t
11302	23.1	2026-02-04 03:29:59.103+00	t
11307	23.1	2026-02-04 03:30:14.138+00	t
11316	23.1	2026-02-04 03:30:41.274+00	t
11321	23.125	2026-02-04 03:30:56.358+00	t
11326	23.125	2026-02-04 03:31:11.443+00	t
11331	23.125	2026-02-04 03:31:26.528+00	t
11335	23.375	2026-02-04 03:31:38.575+00	t
11340	23.125	2026-02-04 03:31:53.609+00	t
11345	23.125	2026-02-04 03:32:08.694+00	t
11350	23.125	2026-02-04 03:32:23.8+00	t
11354	23.125	2026-02-04 03:32:35.9+00	t
11359	23.375	2026-02-04 03:32:50.982+00	t
11364	23.125	2026-02-04 03:33:06.114+00	t
11369	23.15	2026-02-04 03:33:21.151+00	t
11373	23.15	2026-02-04 03:33:33.2+00	t
11378	23.4	2026-02-04 03:33:48.358+00	t
11383	23.15	2026-02-04 03:34:03.444+00	t
11388	23.15	2026-02-04 03:34:18.531+00	t
11392	23.4	2026-02-04 03:34:30.58+00	t
11397	23.425	2026-02-04 03:34:45.67+00	t
11402	23.15	2026-02-04 03:35:00.707+00	t
11407	23.425	2026-02-04 03:35:15.77+00	t
11416	23.425	2026-02-04 03:35:42.882+00	t
11421	23.675	2026-02-04 03:35:57.943+00	t
11426	23.675	2026-02-04 03:36:13.079+00	t
11431	23.425	2026-02-04 03:36:28.165+00	t
11435	23.675	2026-02-04 03:36:40.217+00	t
11440	23.425	2026-02-04 03:36:55.306+00	t
11445	23.675	2026-02-04 03:37:10.344+00	t
11450	23.7	2026-02-04 03:37:25.433+00	t
11454	23.425	2026-02-04 03:37:37.483+00	t
11459	23.45	2026-02-04 03:37:52.616+00	t
11464	23.7	2026-02-04 03:38:07.752+00	t
11469	23.7	2026-02-04 03:38:22.887+00	t
11473	23.7	2026-02-04 03:38:34.986+00	t
11478	23.7	2026-02-04 03:38:50.12+00	t
11483	23.45	2026-02-04 03:39:05.256+00	t
11488	23.7	2026-02-04 03:39:20.342+00	t
11492	23.7	2026-02-04 03:39:32.391+00	t
11497	23.7	2026-02-04 03:39:47.527+00	t
11502	23.7	2026-02-04 03:40:02.614+00	t
11507	23.725	2026-02-04 03:40:17.698+00	t
11516	23.475	2026-02-04 03:40:44.931+00	t
11521	23.725	2026-02-04 03:41:00.068+00	t
11526	23.725	2026-02-04 03:41:15.155+00	t
11531	23.725	2026-02-04 03:41:30.193+00	t
11535	23.725	2026-02-04 03:41:42.291+00	t
11540	23.725	2026-02-04 03:41:57.426+00	t
11545	23.725	2026-02-04 03:42:12.561+00	t
11550	23.725	2026-02-04 03:42:27.694+00	t
11554	23.725	2026-02-04 03:42:39.842+00	t
11559	23.725	2026-02-04 03:42:54.928+00	t
11564	23.725	2026-02-04 03:43:10.014+00	t
11569	23.725	2026-02-04 03:43:25.148+00	t
11573	23.75	2026-02-04 03:43:37.292+00	t
11578	23.75	2026-02-04 03:43:52.374+00	t
11583	24.25	2026-02-04 03:44:07.455+00	t
11588	23.75	2026-02-04 03:44:22.538+00	t
11592	23.75	2026-02-04 03:44:34.609+00	t
11597	23.75	2026-02-04 03:44:49.74+00	t
11602	23.75	2026-02-04 03:45:04.848+00	t
11607	23.75	2026-02-04 03:45:19.907+00	t
11611	23.75	2026-02-04 03:45:32.028+00	t
11616	24.0	2026-02-04 03:45:47.108+00	t
11621	24.0	2026-02-04 03:46:02.238+00	t
11626	23.75	2026-02-04 03:46:17.368+00	t
11635	24.025	2026-02-04 03:46:44.498+00	t
11640	23.775	2026-02-04 03:46:59.63+00	t
11645	24.0	2026-02-04 03:47:14.717+00	t
11650	24.025	2026-02-04 03:47:29.876+00	t
11654	24.025	2026-02-04 03:47:41.925+00	t
11659	24.025	2026-02-04 03:47:56.989+00	t
11664	24.025	2026-02-04 03:48:12.174+00	t
11669	24.025	2026-02-04 03:48:27.263+00	t
11672	24.025	2026-02-04 03:48:36.323+00	t
11673	24.025	2026-02-04 03:48:39.311+00	t
11674	24.025	2026-02-04 03:48:42.323+00	t
11675	24.025	2026-02-04 03:48:45.36+00	t
11679	24.025	2026-02-04 03:48:57.459+00	t
11680	23.775	2026-02-04 03:49:00.497+00	t
11684	24.275	2026-02-04 03:49:12.545+00	t
11685	24.025	2026-02-04 03:49:15.581+00	t
11689	24.025	2026-02-04 03:49:27.675+00	t
11690	24.025	2026-02-04 03:49:30.712+00	t
11693	24.025	2026-02-04 03:49:39.77+00	t
11694	24.025	2026-02-04 03:49:42.783+00	t
11698	24.3	2026-02-04 03:49:54.878+00	t
11699	24.3	2026-02-04 03:49:57.914+00	t
11703	24.025	2026-02-04 03:50:10.011+00	t
11704	24.025	2026-02-04 03:50:13.047+00	t
11708	24.275	2026-02-04 03:50:25.145+00	t
11709	24.05	2026-02-04 03:50:28.182+00	t
11712	24.05	2026-02-04 03:50:37.292+00	t
11713	24.3	2026-02-04 03:50:40.329+00	t
11717	24.05	2026-02-04 03:50:52.376+00	t
11718	24.3	2026-02-04 03:50:55.414+00	t
11722	24.05	2026-02-04 03:51:07.51+00	t
11723	24.05	2026-02-04 03:51:10.545+00	t
11727	24.05	2026-02-04 03:51:22.689+00	t
11728	24.05	2026-02-04 03:51:25.725+00	t
11729	24.05	2026-02-04 03:51:28.762+00	t
11731	24.05	2026-02-04 03:51:34.835+00	t
11732	24.05	2026-02-04 03:51:37.873+00	t
11733	24.05	2026-02-04 03:51:40.911+00	t
11736	24.05	2026-02-04 03:51:50.022+00	t
11737	24.05	2026-02-04 03:51:53.058+00	t
11738	24.05	2026-02-04 03:51:56.094+00	t
11741	24.05	2026-02-04 03:52:05.203+00	t
11742	24.05	2026-02-04 03:52:08.239+00	t
11743	24.05	2026-02-04 03:52:11.277+00	t
11746	24.05	2026-02-04 03:52:20.291+00	t
11747	24.05	2026-02-04 03:52:23.328+00	t
11748	24.05	2026-02-04 03:52:26.315+00	t
11751	24.075	2026-02-04 03:52:35.352+00	t
11752	24.075	2026-02-04 03:52:38.363+00	t
11755	24.05	2026-02-04 03:52:47.425+00	t
11756	24.3	2026-02-04 03:52:50.413+00	t
11757	24.05	2026-02-04 03:52:53.448+00	t
8099	24.05	2026-02-03 07:53:01.27+00	t
8100	24.05	2026-02-03 07:53:07.294+00	t
8101	24.05	2026-02-03 07:53:10.289+00	t
8102	25.05	2026-02-03 07:53:13.325+00	t
8103	24.05	2026-02-03 07:53:16.361+00	t
8104	24.05	2026-02-03 07:53:19.346+00	t
8105	24.05	2026-02-03 07:53:22.382+00	t
8106	23.8	2026-02-03 07:53:25.418+00	t
8107	23.8	2026-02-03 07:53:28.404+00	t
8108	23.8	2026-02-03 07:53:31.441+00	t
8109	23.775	2026-02-03 07:53:34.477+00	t
8110	23.775	2026-02-03 07:53:37.463+00	t
8111	23.775	2026-02-03 07:53:40.499+00	t
8112	23.775	2026-02-03 07:53:43.533+00	t
8113	23.775	2026-02-03 07:53:46.569+00	t
8114	23.775	2026-02-03 07:53:49.603+00	t
8115	23.775	2026-02-03 07:53:52.59+00	t
8116	23.775	2026-02-03 07:53:55.624+00	t
8117	23.775	2026-02-03 07:53:58.659+00	t
8118	23.775	2026-02-03 07:54:01.694+00	t
8119	23.775	2026-02-03 07:54:04.728+00	t
8120	23.775	2026-02-03 07:54:07.764+00	t
8121	23.775	2026-02-03 07:54:10.75+00	t
8122	24.025	2026-02-03 07:54:13.785+00	t
8123	24.025	2026-02-03 07:54:16.82+00	t
8124	23.775	2026-02-03 07:54:19.856+00	t
8125	24.025	2026-02-03 07:54:22.843+00	t
8126	24.025	2026-02-03 07:54:25.88+00	t
8127	23.775	2026-02-03 07:54:28.916+00	t
8128	23.775	2026-02-03 07:54:31.951+00	t
8129	23.775	2026-02-03 07:54:34.987+00	t
8130	24.025	2026-02-03 07:54:38.024+00	t
8131	23.775	2026-02-03 07:54:41.011+00	t
8132	23.775	2026-02-03 07:54:44.048+00	t
8133	23.775	2026-02-03 07:54:47.083+00	t
8134	23.775	2026-02-03 07:54:50.119+00	t
8135	23.775	2026-02-03 07:54:53.154+00	t
8136	23.775	2026-02-03 07:54:56.191+00	t
8137	23.775	2026-02-03 07:54:59.178+00	t
8138	23.775	2026-02-03 07:55:02.214+00	t
8139	23.775	2026-02-03 07:55:05.25+00	t
8140	24.025	2026-02-03 07:55:08.286+00	t
8141	23.775	2026-02-03 07:55:11.322+00	t
8142	24.025	2026-02-03 07:55:14.359+00	t
8143	24.025	2026-02-03 07:55:17.348+00	t
8144	23.775	2026-02-03 07:55:20.385+00	t
8145	23.775	2026-02-03 07:55:23.42+00	t
8146	23.775	2026-02-03 07:55:26.456+00	t
8147	23.775	2026-02-03 07:55:29.492+00	t
8148	24.025	2026-02-03 07:55:32.527+00	t
8149	24.025	2026-02-03 07:55:35.563+00	t
8150	24.025	2026-02-03 07:55:38.6+00	t
8151	24.025	2026-02-03 07:55:41.636+00	t
8152	24.025	2026-02-03 07:55:44.672+00	t
8153	24.025	2026-02-03 07:55:47.708+00	t
8154	23.775	2026-02-03 07:55:50.744+00	t
8155	23.775	2026-02-03 07:55:53.781+00	t
8156	24.025	2026-02-03 07:55:56.769+00	t
8157	23.775	2026-02-03 07:55:59.806+00	t
8158	23.775	2026-02-03 07:56:02.792+00	t
8159	24.025	2026-02-03 07:56:05.828+00	t
8160	23.775	2026-02-03 07:56:08.882+00	t
8161	23.775	2026-02-03 07:56:11.875+00	t
8162	24.025	2026-02-03 07:56:14.911+00	t
8163	23.775	2026-02-03 07:56:17.954+00	t
8164	23.775	2026-02-03 07:56:20.95+00	t
8165	23.775	2026-02-03 07:56:23.95+00	t
8166	23.775	2026-02-03 07:56:26.986+00	t
8167	24.025	2026-02-03 07:56:29.973+00	t
8168	23.775	2026-02-03 07:56:33.009+00	t
8169	24.025	2026-02-03 07:56:35.994+00	t
8170	24.025	2026-02-03 07:56:39.03+00	t
8171	24.275	2026-02-03 07:56:42.087+00	t
8172	24.025	2026-02-03 07:56:45.074+00	t
8173	23.775	2026-02-03 07:56:48.073+00	t
8174	23.775	2026-02-03 07:56:51.098+00	t
8175	23.775	2026-02-03 07:56:54.091+00	t
8176	24.025	2026-02-03 07:56:57.127+00	t
8177	23.775	2026-02-03 07:57:00.164+00	t
8178	23.775	2026-02-03 07:57:03.2+00	t
8179	23.775	2026-02-03 07:57:06.237+00	t
8180	23.775	2026-02-03 07:57:09.224+00	t
8181	23.775	2026-02-03 07:57:12.263+00	t
8182	23.75	2026-02-03 07:57:15.248+00	t
8183	24.0	2026-02-03 07:57:18.285+00	t
8184	23.75	2026-02-03 07:57:21.296+00	t
8185	24.0	2026-02-03 07:57:24.334+00	t
8186	24.0	2026-02-03 07:57:27.37+00	t
8187	23.75	2026-02-03 07:57:30.357+00	t
8188	23.75	2026-02-03 07:57:33.393+00	t
8189	24.0	2026-02-03 07:57:36.404+00	t
8190	24.0	2026-02-03 07:57:39.441+00	t
8191	24.0	2026-02-03 07:57:42.45+00	t
8192	24.0	2026-02-03 07:57:45.487+00	t
8193	24.0	2026-02-03 07:57:48.497+00	t
8194	24.0	2026-02-03 07:57:51.533+00	t
8195	24.25	2026-02-03 07:57:54.543+00	t
8196	24.25	2026-02-03 07:57:57.581+00	t
8197	24.0	2026-02-03 07:58:00.617+00	t
8198	24.25	2026-02-03 07:58:03.654+00	t
8199	24.25	2026-02-03 07:58:06.691+00	t
8200	24.0	2026-02-03 07:58:09.727+00	t
8201	24.0	2026-02-03 07:58:12.715+00	t
8202	24.25	2026-02-03 07:58:15.753+00	t
8203	24.0	2026-02-03 07:58:18.764+00	t
8204	24.0	2026-02-03 07:58:21.801+00	t
8205	24.25	2026-02-03 07:58:24.812+00	t
8206	23.75	2026-02-03 07:58:27.85+00	t
8207	24.0	2026-02-03 07:58:30.837+00	t
8208	23.75	2026-02-03 07:58:33.876+00	t
8209	23.75	2026-02-03 07:58:36.862+00	t
8210	23.75	2026-02-03 07:58:39.898+00	t
8211	24.0	2026-02-03 07:58:42.935+00	t
8212	23.75	2026-02-03 07:58:45.945+00	t
8213	24.0	2026-02-03 07:58:48.982+00	t
8214	23.75	2026-02-03 07:58:52.019+00	t
8215	23.75	2026-02-03 07:58:55.056+00	t
8216	23.75	2026-02-03 07:58:58.043+00	t
8217	23.75	2026-02-03 07:59:01.081+00	t
8218	24.0	2026-02-03 07:59:04.118+00	t
8219	24.0	2026-02-03 07:59:07.155+00	t
8220	23.75	2026-02-03 07:59:10.193+00	t
8221	24.0	2026-02-03 07:59:13.23+00	t
8222	24.0	2026-02-03 07:59:16.216+00	t
8223	24.0	2026-02-03 07:59:19.261+00	t
8224	24.0	2026-02-03 07:59:22.286+00	t
8225	24.0	2026-02-03 07:59:25.279+00	t
8226	23.75	2026-02-03 07:59:28.316+00	t
8227	23.75	2026-02-03 07:59:31.353+00	t
8228	24.0	2026-02-03 07:59:34.39+00	t
8229	24.0	2026-02-03 07:59:37.376+00	t
8230	23.75	2026-02-03 07:59:40.415+00	t
8231	23.725	2026-02-03 07:59:43.452+00	t
8232	23.975	2026-02-03 07:59:46.488+00	t
8233	23.975	2026-02-03 07:59:49.526+00	t
8234	23.975	2026-02-03 07:59:52.564+00	t
8235	23.975	2026-02-03 07:59:55.552+00	t
8236	23.975	2026-02-03 07:59:58.564+00	t
8237	23.975	2026-02-03 08:00:01.575+00	t
8238	23.975	2026-02-03 08:00:04.611+00	t
8239	23.725	2026-02-03 08:00:07.599+00	t
8240	23.975	2026-02-03 08:00:10.636+00	t
8241	23.975	2026-02-03 08:00:13.673+00	t
8242	24.225	2026-02-03 08:00:16.662+00	t
8243	24.225	2026-02-03 08:00:19.699+00	t
8244	24.225	2026-02-03 08:00:22.734+00	t
8245	23.975	2026-02-03 08:00:25.771+00	t
8246	23.975	2026-02-03 08:00:28.809+00	t
8247	23.975	2026-02-03 08:00:31.797+00	t
8248	23.725	2026-02-03 08:00:34.835+00	t
8249	23.975	2026-02-03 08:00:37.821+00	t
8250	23.975	2026-02-03 08:00:40.859+00	t
8251	23.975	2026-02-03 08:00:43.848+00	t
8252	23.725	2026-02-03 08:00:46.884+00	t
8253	23.975	2026-02-03 08:00:49.871+00	t
8254	23.725	2026-02-03 08:00:52.909+00	t
8255	24.225	2026-02-03 08:00:55.897+00	t
8256	24.225	2026-02-03 08:00:58.933+00	t
8257	24.225	2026-02-03 08:01:01.922+00	t
8258	23.975	2026-02-03 08:01:04.96+00	t
8259	23.975	2026-02-03 08:01:07.947+00	t
8260	24.225	2026-02-03 08:01:10.982+00	t
8261	24.225	2026-02-03 08:01:14.018+00	t
8262	24.225	2026-02-03 08:01:17.054+00	t
8263	24.225	2026-02-03 08:01:20.091+00	t
8264	24.225	2026-02-03 08:01:23.128+00	t
8265	24.225	2026-02-03 08:01:26.163+00	t
8266	24.225	2026-02-03 08:01:29.2+00	t
8267	23.975	2026-02-03 08:01:32.235+00	t
8268	24.225	2026-02-03 08:01:35.271+00	t
8269	24.225	2026-02-03 08:01:38.307+00	t
8270	24.225	2026-02-03 08:01:41.343+00	t
8271	24.225	2026-02-03 08:01:44.379+00	t
8272	23.975	2026-02-03 08:01:47.416+00	t
8273	23.975	2026-02-03 08:01:50.452+00	t
8274	23.975	2026-02-03 08:01:53.489+00	t
8275	24.225	2026-02-03 08:01:56.477+00	t
8276	24.225	2026-02-03 08:01:59.515+00	t
8277	24.225	2026-02-03 08:02:02.502+00	t
8278	24.225	2026-02-03 08:02:05.539+00	t
8279	23.975	2026-02-03 08:02:08.528+00	t
8280	24.225	2026-02-03 08:02:11.565+00	t
8281	24.25	2026-02-03 08:02:14.553+00	t
8282	24.25	2026-02-03 08:02:17.588+00	t
8283	23.975	2026-02-03 08:02:20.624+00	t
8284	24.225	2026-02-03 08:02:23.66+00	t
8285	24.225	2026-02-03 08:02:26.695+00	t
8286	24.225	2026-02-03 08:02:29.731+00	t
8287	24.225	2026-02-03 08:02:32.769+00	t
8288	24.225	2026-02-03 08:02:35.804+00	t
8289	23.975	2026-02-03 08:02:38.84+00	t
8290	24.25	2026-02-03 08:02:41.875+00	t
8291	23.975	2026-02-03 08:02:44.912+00	t
8292	24.0	2026-02-03 08:02:47.899+00	t
8293	23.975	2026-02-03 08:02:50.936+00	t
8294	24.225	2026-02-03 08:02:53.972+00	t
8295	24.225	2026-02-03 08:02:57.007+00	t
8296	24.225	2026-02-03 08:03:00.044+00	t
8297	24.225	2026-02-03 08:03:03.08+00	t
8298	24.225	2026-02-03 08:03:06.115+00	t
8299	24.225	2026-02-03 08:03:09.153+00	t
8300	24.225	2026-02-03 08:03:12.188+00	t
8301	24.225	2026-02-03 08:03:15.224+00	t
8302	23.975	2026-02-03 08:03:18.261+00	t
8303	24.225	2026-02-03 08:03:21.297+00	t
8304	24.25	2026-02-03 08:03:24.285+00	t
8305	24.25	2026-02-03 08:03:27.321+00	t
8306	24.0	2026-02-03 08:03:30.357+00	t
8307	24.25	2026-02-03 08:03:33.393+00	t
8308	24.25	2026-02-03 08:03:36.428+00	t
8309	24.25	2026-02-03 08:03:39.465+00	t
8310	24.25	2026-02-03 08:03:42.452+00	t
8311	24.25	2026-02-03 08:03:45.489+00	t
8312	24.0	2026-02-03 08:03:48.525+00	t
8313	24.0	2026-02-03 08:03:51.56+00	t
8314	24.25	2026-02-03 08:03:54.597+00	t
8315	24.25	2026-02-03 08:03:57.634+00	t
8316	24.0	2026-02-03 08:04:00.621+00	t
8317	24.0	2026-02-03 08:04:03.657+00	t
8318	24.0	2026-02-03 08:04:06.693+00	t
8319	24.0	2026-02-03 08:04:09.729+00	t
8320	24.25	2026-02-03 08:04:12.764+00	t
8321	24.25	2026-02-03 08:04:15.801+00	t
8322	24.25	2026-02-03 08:04:18.789+00	t
8323	24.25	2026-02-03 08:04:21.825+00	t
8324	24.0	2026-02-03 08:04:24.861+00	t
8325	24.25	2026-02-03 08:04:27.896+00	t
8326	24.25	2026-02-03 08:04:30.932+00	t
8327	24.25	2026-02-03 08:04:33.969+00	t
8328	24.25	2026-02-03 08:04:36.955+00	t
8329	24.25	2026-02-03 08:04:39.992+00	t
8330	24.25	2026-02-03 08:04:43.027+00	t
8331	24.25	2026-02-03 08:04:46.063+00	t
8332	24.0	2026-02-03 08:04:49.099+00	t
8333	24.25	2026-02-03 08:04:52.109+00	t
8334	24.25	2026-02-03 08:04:55.144+00	t
8335	24.25	2026-02-03 08:04:58.18+00	t
8336	24.0	2026-02-03 08:05:01.215+00	t
8337	24.25	2026-02-03 08:05:04.201+00	t
8338	24.25	2026-02-03 08:05:07.237+00	t
8339	24.25	2026-02-03 08:05:10.273+00	t
8340	24.25	2026-02-03 08:05:13.309+00	t
8341	24.25	2026-02-03 08:05:16.344+00	t
8342	24.25	2026-02-03 08:05:19.38+00	t
8343	24.25	2026-02-03 08:05:22.415+00	t
8344	24.25	2026-02-03 08:05:25.402+00	t
8345	24.25	2026-02-03 08:05:28.439+00	t
8346	24.25	2026-02-03 08:05:31.474+00	t
8347	24.25	2026-02-03 08:05:34.51+00	t
8348	24.25	2026-02-03 08:05:37.545+00	t
8349	24.25	2026-02-03 08:05:40.581+00	t
8350	24.25	2026-02-03 08:05:43.567+00	t
8351	23.75	2026-02-03 08:05:46.605+00	t
8352	24.25	2026-02-03 08:05:49.642+00	t
8353	24.0	2026-02-03 08:05:52.627+00	t
8354	24.0	2026-02-03 08:05:55.663+00	t
8355	24.0	2026-02-03 08:05:58.672+00	t
8356	24.0	2026-02-03 08:06:01.707+00	t
8357	24.25	2026-02-03 08:06:04.717+00	t
8358	24.0	2026-02-03 08:06:07.753+00	t
8359	24.25	2026-02-03 08:06:10.763+00	t
8360	24.0	2026-02-03 08:06:13.799+00	t
8361	24.25	2026-02-03 08:06:16.835+00	t
8362	24.25	2026-02-03 08:06:19.822+00	t
8363	24.0	2026-02-03 08:06:22.858+00	t
8364	24.25	2026-02-03 08:06:25.867+00	t
8365	24.25	2026-02-03 08:06:28.903+00	t
8366	24.25	2026-02-03 08:06:31.939+00	t
8367	24.0	2026-02-03 08:06:34.925+00	t
8368	24.0	2026-02-03 08:06:37.961+00	t
8369	24.0	2026-02-03 08:06:40.972+00	t
8370	24.25	2026-02-03 08:06:44.008+00	t
8371	24.275	2026-02-03 08:06:47.045+00	t
8372	24.25	2026-02-03 08:06:50.03+00	t
8373	24.25	2026-02-03 08:06:53.066+00	t
8374	24.0	2026-02-03 08:06:56.101+00	t
8375	24.25	2026-02-03 08:06:59.111+00	t
8376	24.25	2026-02-03 08:07:02.146+00	t
8377	24.0	2026-02-03 08:07:05.182+00	t
8378	24.0	2026-02-03 08:07:08.191+00	t
8379	24.0	2026-02-03 08:07:11.226+00	t
8380	24.025	2026-02-03 08:07:14.262+00	t
8381	24.275	2026-02-03 08:07:17.249+00	t
8382	24.025	2026-02-03 08:07:20.285+00	t
8383	24.25	2026-02-03 08:07:23.322+00	t
8384	24.25	2026-02-03 08:07:26.357+00	t
8385	24.25	2026-02-03 08:07:29.393+00	t
8386	24.0	2026-02-03 08:07:32.428+00	t
8387	24.0	2026-02-03 08:07:35.437+00	t
8388	24.25	2026-02-03 08:07:38.473+00	t
8389	24.0	2026-02-03 08:07:41.508+00	t
8390	24.0	2026-02-03 08:07:44.518+00	t
8391	24.0	2026-02-03 08:07:47.554+00	t
8392	24.25	2026-02-03 08:07:50.59+00	t
8393	24.25	2026-02-03 08:07:53.576+00	t
8394	24.275	2026-02-03 08:07:56.613+00	t
8395	24.275	2026-02-03 08:07:59.651+00	t
8396	24.025	2026-02-03 08:08:02.636+00	t
8397	24.275	2026-02-03 08:08:05.672+00	t
8398	24.025	2026-02-03 08:08:08.707+00	t
8399	24.025	2026-02-03 08:08:11.743+00	t
8400	24.025	2026-02-03 08:08:14.778+00	t
8401	24.025	2026-02-03 08:08:17.816+00	t
8402	24.025	2026-02-03 08:08:20.802+00	t
8403	24.025	2026-02-03 08:08:23.837+00	t
8404	24.025	2026-02-03 08:08:26.873+00	t
8405	24.275	2026-02-03 08:08:29.908+00	t
8406	24.025	2026-02-03 08:08:32.945+00	t
8407	24.275	2026-02-03 08:08:35.932+00	t
8408	24.025	2026-02-03 08:08:38.967+00	t
8409	24.025	2026-02-03 08:08:42.003+00	t
8410	24.275	2026-02-03 08:08:45.04+00	t
8411	24.275	2026-02-03 08:08:48.027+00	t
8412	24.025	2026-02-03 08:08:51.063+00	t
8413	24.025	2026-02-03 08:08:54.099+00	t
8414	24.025	2026-02-03 08:08:57.135+00	t
8415	24.275	2026-02-03 08:09:00.17+00	t
8416	24.275	2026-02-03 08:09:03.207+00	t
8417	24.275	2026-02-03 08:09:06.194+00	t
8418	24.275	2026-02-03 08:09:09.23+00	t
8419	24.275	2026-02-03 08:09:12.266+00	t
8420	24.275	2026-02-03 08:09:15.301+00	t
8421	24.275	2026-02-03 08:09:18.338+00	t
8422	24.275	2026-02-03 08:09:21.375+00	t
8423	24.275	2026-02-03 08:09:24.361+00	t
8424	24.025	2026-02-03 08:09:27.396+00	t
8425	24.275	2026-02-03 08:09:30.431+00	t
8426	24.275	2026-02-03 08:09:33.467+00	t
8427	24.275	2026-02-03 08:09:36.502+00	t
8428	24.275	2026-02-03 08:09:39.539+00	t
8429	24.275	2026-02-03 08:09:42.526+00	t
8430	24.025	2026-02-03 08:09:45.562+00	t
8431	24.025	2026-02-03 08:09:48.598+00	t
8432	24.025	2026-02-03 08:09:51.633+00	t
8433	24.275	2026-02-03 08:09:54.669+00	t
8434	24.025	2026-02-03 08:09:57.705+00	t
8435	24.025	2026-02-03 08:10:00.692+00	t
8436	24.275	2026-02-03 08:10:03.728+00	t
8437	24.025	2026-02-03 08:10:06.762+00	t
8438	24.275	2026-02-03 08:10:09.797+00	t
8439	24.275	2026-02-03 08:10:12.831+00	t
8440	24.025	2026-02-03 08:10:15.867+00	t
8441	24.025	2026-02-03 08:10:18.852+00	t
8442	24.025	2026-02-03 08:10:21.888+00	t
8443	24.025	2026-02-03 08:10:24.922+00	t
8444	24.275	2026-02-03 08:10:27.957+00	t
8445	24.025	2026-02-03 08:10:30.993+00	t
8446	24.025	2026-02-03 08:10:34.028+00	t
8447	24.025	2026-02-03 08:10:37.015+00	t
8448	24.025	2026-02-03 08:10:40.05+00	t
8449	24.025	2026-02-03 08:10:43.085+00	t
8450	24.275	2026-02-03 08:10:46.12+00	t
8451	24.275	2026-02-03 08:10:49.154+00	t
8452	24.025	2026-02-03 08:10:52.19+00	t
8453	24.025	2026-02-03 08:10:55.176+00	t
8454	24.025	2026-02-03 08:10:58.212+00	t
8455	24.025	2026-02-03 08:11:01.246+00	t
8456	24.025	2026-02-03 08:11:04.281+00	t
8457	24.275	2026-02-03 08:11:07.317+00	t
8458	24.025	2026-02-03 08:11:10.352+00	t
8459	24.025	2026-02-03 08:11:13.338+00	t
8460	24.025	2026-02-03 08:11:16.373+00	t
8461	24.275	2026-02-03 08:11:19.408+00	t
8462	24.275	2026-02-03 08:11:22.442+00	t
8463	24.025	2026-02-03 08:11:25.478+00	t
8464	24.025	2026-02-03 08:11:28.514+00	t
8465	24.275	2026-02-03 08:11:31.5+00	t
8466	24.275	2026-02-03 08:11:34.536+00	t
8467	24.025	2026-02-03 08:11:37.57+00	t
8468	24.025	2026-02-03 08:11:40.605+00	t
8469	24.025	2026-02-03 08:11:43.639+00	t
8470	24.275	2026-02-03 08:11:46.675+00	t
8471	24.025	2026-02-03 08:11:49.662+00	t
8472	24.275	2026-02-03 08:11:52.697+00	t
8473	24.025	2026-02-03 08:11:55.732+00	t
8474	24.025	2026-02-03 08:11:58.767+00	t
8475	24.025	2026-02-03 08:12:01.802+00	t
8476	24.275	2026-02-03 08:12:04.838+00	t
8477	24.275	2026-02-03 08:12:07.824+00	t
8478	24.275	2026-02-03 08:12:10.86+00	t
8479	24.025	2026-02-03 08:12:13.894+00	t
8480	24.275	2026-02-03 08:12:16.93+00	t
8481	24.025	2026-02-03 08:12:19.965+00	t
8482	24.275	2026-02-03 08:12:23.001+00	t
8483	24.275	2026-02-03 08:12:25.988+00	t
8484	24.025	2026-02-03 08:12:29.023+00	t
8485	24.025	2026-02-03 08:12:32.058+00	t
8486	24.025	2026-02-03 08:12:35.092+00	t
8487	24.025	2026-02-03 08:12:38.127+00	t
8488	24.275	2026-02-03 08:12:41.163+00	t
8489	24.025	2026-02-03 08:12:44.149+00	t
8490	24.025	2026-02-03 08:12:47.184+00	t
8491	24.275	2026-02-03 08:12:50.219+00	t
8492	24.025	2026-02-03 08:12:53.254+00	t
8493	24.025	2026-02-03 08:12:56.289+00	t
8494	24.025	2026-02-03 08:12:59.325+00	t
8495	24.025	2026-02-03 08:13:02.31+00	t
8496	24.025	2026-02-03 08:13:05.346+00	t
8497	24.025	2026-02-03 08:13:08.38+00	t
8498	24.025	2026-02-03 08:13:11.415+00	t
8499	24.025	2026-02-03 08:13:14.451+00	t
8500	24.025	2026-02-03 08:13:17.486+00	t
8501	24.025	2026-02-03 08:13:20.472+00	t
8502	24.025	2026-02-03 08:13:23.507+00	t
8503	24.275	2026-02-03 08:13:26.542+00	t
8504	24.025	2026-02-03 08:13:29.577+00	t
8505	24.275	2026-02-03 08:13:32.611+00	t
8506	24.025	2026-02-03 08:13:35.647+00	t
8507	24.025	2026-02-03 08:13:38.632+00	t
8508	24.025	2026-02-03 08:13:41.668+00	t
8509	24.025	2026-02-03 08:13:44.703+00	t
8510	24.025	2026-02-03 08:13:47.738+00	t
8511	24.025	2026-02-03 08:13:50.773+00	t
8512	24.025	2026-02-03 08:13:53.808+00	t
8513	24.275	2026-02-03 08:13:56.795+00	t
8514	24.275	2026-02-03 08:13:59.83+00	t
8515	24.025	2026-02-03 08:14:02.865+00	t
8516	24.025	2026-02-03 08:14:05.899+00	t
8517	24.025	2026-02-03 08:14:08.935+00	t
8518	24.275	2026-02-03 08:14:11.971+00	t
8519	24.025	2026-02-03 08:14:14.957+00	t
8520	24.025	2026-02-03 08:14:17.993+00	t
8521	24.025	2026-02-03 08:14:21.027+00	t
8522	24.025	2026-02-03 08:14:24.062+00	t
8523	24.275	2026-02-03 08:14:27.097+00	t
8524	24.275	2026-02-03 08:14:30.132+00	t
8525	24.025	2026-02-03 08:14:33.119+00	t
8526	24.025	2026-02-03 08:14:36.154+00	t
8527	23.775	2026-02-03 08:14:39.189+00	t
8528	24.025	2026-02-03 08:14:42.223+00	t
8529	24.05	2026-02-03 08:28:37.845+00	t
8530	23.6	2026-02-03 10:05:25.21+00	t
8531	23.6	2026-02-03 10:05:28.246+00	t
8532	23.35	2026-02-03 10:05:31.281+00	t
8533	23.6	2026-02-03 10:05:34.316+00	t
8534	23.6	2026-02-03 10:05:37.35+00	t
8535	23.6	2026-02-03 10:05:40.385+00	t
8536	23.35	2026-02-03 10:05:43.42+00	t
8537	23.6	2026-02-03 10:05:46.455+00	t
8538	23.6	2026-02-03 10:05:49.491+00	t
8539	23.6	2026-02-03 10:05:52.526+00	t
8540	23.6	2026-02-03 10:05:55.561+00	t
8541	23.6	2026-02-03 10:05:58.596+00	t
8542	23.6	2026-02-03 10:06:01.63+00	t
8543	23.6	2026-02-03 10:06:04.687+00	t
8544	23.6	2026-02-03 10:06:07.699+00	t
8545	23.6	2026-02-03 10:06:10.689+00	t
8546	23.6	2026-02-03 10:06:13.725+00	t
8547	23.35	2026-02-03 10:06:16.76+00	t
8548	23.35	2026-02-03 10:06:19.795+00	t
8549	23.6	2026-02-03 10:06:22.831+00	t
8550	23.6	2026-02-03 10:06:25.868+00	t
8551	23.35	2026-02-03 10:06:28.855+00	t
8552	23.6	2026-02-03 10:06:31.891+00	t
8553	23.6	2026-02-03 10:06:34.926+00	t
8554	23.6	2026-02-03 10:06:37.962+00	t
8555	23.35	2026-02-03 10:06:40.997+00	t
8556	23.325	2026-02-03 10:06:44.035+00	t
8557	23.325	2026-02-03 10:06:47.021+00	t
8558	23.325	2026-02-03 10:06:50.057+00	t
8559	23.575	2026-02-03 10:06:53.093+00	t
8560	23.575	2026-02-03 10:06:56.128+00	t
8561	23.575	2026-02-03 10:06:59.163+00	t
8562	23.325	2026-02-03 10:07:02.2+00	t
8563	23.575	2026-02-03 10:07:05.237+00	t
8564	23.325	2026-02-03 10:07:08.273+00	t
8565	23.325	2026-02-03 10:07:11.31+00	t
8566	23.325	2026-02-03 10:07:14.347+00	t
8567	23.575	2026-02-03 10:07:17.383+00	t
8568	23.325	2026-02-03 10:07:20.371+00	t
8569	23.325	2026-02-03 10:07:23.408+00	t
8570	23.325	2026-02-03 10:07:26.395+00	t
8571	23.075	2026-02-03 10:07:29.431+00	t
8572	23.3	2026-02-03 10:07:32.466+00	t
8573	23.3	2026-02-03 10:07:35.502+00	t
8574	23.325	2026-02-03 10:07:38.537+00	t
8575	23.325	2026-02-03 10:07:41.574+00	t
8576	23.3	2026-02-03 10:07:44.561+00	t
8577	23.3	2026-02-03 10:07:47.596+00	t
8578	23.3	2026-02-03 10:07:50.632+00	t
8579	23.55	2026-02-03 10:07:53.668+00	t
8580	23.3	2026-02-03 10:07:56.704+00	t
8581	23.05	2026-02-03 10:07:59.741+00	t
8582	23.3	2026-02-03 10:08:02.726+00	t
8583	23.3	2026-02-03 10:08:05.762+00	t
8584	23.3	2026-02-03 10:08:08.797+00	t
8585	23.05	2026-02-03 10:08:11.833+00	t
8586	23.3	2026-02-03 10:08:14.869+00	t
8587	23.05	2026-02-03 10:08:17.906+00	t
8588	23.275	2026-02-03 10:08:20.892+00	t
8589	23.025	2026-02-03 10:08:23.927+00	t
8590	23.025	2026-02-03 10:08:26.963+00	t
8591	23.025	2026-02-03 10:08:29.998+00	t
8592	23.025	2026-02-03 10:08:33.035+00	t
8593	23.025	2026-02-03 10:08:36.022+00	t
8594	23.025	2026-02-03 10:08:39.058+00	t
8595	23.025	2026-02-03 10:08:42.093+00	t
8596	23.025	2026-02-03 10:08:45.129+00	t
8597	23.275	2026-02-03 10:08:48.164+00	t
8598	23.025	2026-02-03 10:08:51.151+00	t
8599	23.025	2026-02-03 10:08:54.188+00	t
8600	23.025	2026-02-03 10:08:57.224+00	t
8601	23.025	2026-02-03 10:09:00.259+00	t
8602	23.025	2026-02-03 10:09:03.294+00	t
8603	23.275	2026-02-03 10:09:06.329+00	t
8604	23.025	2026-02-03 10:09:09.317+00	t
8605	23.025	2026-02-03 10:09:12.353+00	t
8606	23.025	2026-02-03 10:09:15.388+00	t
8607	23.025	2026-02-03 10:09:18.424+00	t
8608	23.025	2026-02-03 10:09:21.459+00	t
8609	23.025	2026-02-03 10:09:24.495+00	t
8610	23.0	2026-02-03 10:09:27.53+00	t
8611	23.025	2026-02-03 10:09:30.517+00	t
8612	23.0	2026-02-03 10:09:33.553+00	t
8613	23.0	2026-02-03 10:09:36.589+00	t
8614	23.0	2026-02-03 10:09:39.625+00	t
8615	23.0	2026-02-03 10:09:42.66+00	t
8616	23.0	2026-02-03 10:09:45.696+00	t
8617	23.0	2026-02-03 10:09:48.732+00	t
8618	23.0	2026-02-03 10:09:51.718+00	t
8619	23.0	2026-02-03 10:09:54.754+00	t
8620	23.0	2026-02-03 10:09:57.79+00	t
8621	23.0	2026-02-03 10:10:00.826+00	t
8622	23.0	2026-02-03 10:10:03.861+00	t
8623	23.0	2026-02-03 10:10:06.897+00	t
8624	23.0	2026-02-03 10:10:09.883+00	t
8625	23.0	2026-02-03 10:10:12.92+00	t
8626	23.0	2026-02-03 10:10:15.955+00	t
8627	23.0	2026-02-03 10:10:18.991+00	t
8628	23.0	2026-02-03 10:10:22.026+00	t
8629	23.0	2026-02-03 10:10:25.062+00	t
8630	23.0	2026-02-03 10:10:28.097+00	t
8631	23.0	2026-02-03 10:10:31.084+00	t
8632	23.0	2026-02-03 10:10:34.12+00	t
8633	23.0	2026-02-03 10:10:37.156+00	t
8634	23.0	2026-02-03 10:10:40.191+00	t
8635	23.0	2026-02-03 10:10:43.227+00	t
8636	22.975	2026-02-03 10:10:46.263+00	t
8637	22.975	2026-02-03 10:10:49.251+00	t
8638	22.475	2026-02-03 10:10:52.288+00	t
8639	22.975	2026-02-03 10:10:55.324+00	t
8640	22.975	2026-02-03 10:10:58.361+00	t
8641	22.975	2026-02-03 10:11:01.397+00	t
8642	22.975	2026-02-03 10:11:04.434+00	t
8643	22.975	2026-02-03 10:11:07.471+00	t
8648	22.975	2026-02-03 10:11:22.554+00	t
8649	22.975	2026-02-03 10:11:25.59+00	t
8653	22.975	2026-02-03 10:11:37.686+00	t
8658	22.45	2026-02-03 10:11:52.866+00	t
8660	22.95	2026-02-03 10:11:58.937+00	t
8664	22.95	2026-02-03 10:12:11.031+00	t
8671	22.45	2026-02-03 10:12:32.232+00	t
8672	22.45	2026-02-03 10:12:35.267+00	t
8673	22.95	2026-02-03 10:12:38.303+00	t
8684	22.425	2026-02-03 10:13:11.507+00	t
8692	22.425	2026-02-03 10:13:35.745+00	t
8694	22.925	2026-02-03 10:13:41.816+00	t
8699	22.925	2026-02-03 10:13:57+00	t
8701	22.9	2026-02-03 10:14:03.024+00	t
8706	22.9	2026-02-03 10:14:18.111+00	t
8708	22.9	2026-02-03 10:14:24.134+00	t
8709	22.9	2026-02-03 10:14:27.145+00	t
8711	22.9	2026-02-03 10:14:33.169+00	t
8716	22.9	2026-02-03 10:14:48.253+00	t
8718	22.9	2026-02-03 10:14:54.328+00	t
8725	22.9	2026-02-03 10:15:15.48+00	t
8737	22.875	2026-02-03 10:15:51.722+00	t
8741	22.875	2026-02-03 10:16:03.772+00	t
8746	22.875	2026-02-03 10:16:18.858+00	t
8754	22.375	2026-02-03 10:16:42.96+00	t
8761	22.85	2026-02-03 10:17:04.072+00	t
8765	22.85	2026-02-03 10:17:16.135+00	t
8771	22.35	2026-02-03 10:17:34.225+00	t
8776	22.85	2026-02-03 10:17:49.279+00	t
8778	22.85	2026-02-03 10:17:55.302+00	t
8783	22.85	2026-02-03 10:18:10.409+00	t
8785	22.6	2026-02-03 10:18:16.433+00	t
8789	22.6	2026-02-03 10:18:28.482+00	t
8791	22.85	2026-02-03 10:18:34.506+00	t
8805	22.825	2026-02-03 10:19:16.678+00	t
8809	22.825	2026-02-03 10:19:28.799+00	t
8812	22.825	2026-02-03 10:19:37.81+00	t
8814	22.075	2026-02-03 10:19:43.884+00	t
8820	22.575	2026-02-03 10:20:01.957+00	t
8824	22.575	2026-02-03 10:20:14.005+00	t
8831	22.575	2026-02-03 10:20:35.162+00	t
8837	22.575	2026-02-03 10:20:53.234+00	t
8841	22.55	2026-02-03 10:21:05.328+00	t
8846	22.55	2026-02-03 10:21:20.437+00	t
8853	22.05	2026-02-03 10:21:41.586+00	t
8859	22.55	2026-02-03 10:21:59.686+00	t
8865	22.025	2026-02-03 10:22:17.853+00	t
8874	22.525	2026-02-03 10:22:45.007+00	t
8882	22.525	2026-02-03 10:23:09.171+00	t
8884	22.025	2026-02-03 10:23:15.219+00	t
8893	22.525	2026-02-03 10:23:42.373+00	t
8895	22.525	2026-02-03 10:23:48.421+00	t
8900	22.525	2026-02-03 10:24:03.504+00	t
8905	22.525	2026-02-03 10:24:18.611+00	t
8909	22.5	2026-02-03 10:24:30.709+00	t
8914	22.525	2026-02-03 10:24:45.789+00	t
8925	22.525	2026-02-03 10:25:19.018+00	t
8932	22.5	2026-02-03 10:25:40.124+00	t
8941	22.5	2026-02-03 10:26:07.302+00	t
8946	22.5	2026-02-03 10:26:22.41+00	t
8947	22.5	2026-02-03 10:26:25.448+00	t
8951	22.25	2026-02-03 10:26:37.519+00	t
8956	22.0	2026-02-03 10:26:52.624+00	t
8957	22.5	2026-02-03 10:26:55.66+00	t
8962	22.25	2026-02-03 10:27:10.767+00	t
8966	22.25	2026-02-03 10:27:22.861+00	t
8969	22.25	2026-02-03 10:27:31.945+00	t
8970	22.5	2026-02-03 10:27:34.931+00	t
8975	22.5	2026-02-03 10:27:50.061+00	t
8979	22.25	2026-02-03 10:28:02.131+00	t
8980	22.25	2026-02-03 10:28:05.169+00	t
8985	22.5	2026-02-03 10:28:20.273+00	t
8992	22.0	2026-02-03 10:28:41.404+00	t
8993	22.0	2026-02-03 10:28:44.441+00	t
8998	22.0	2026-02-03 10:28:59.548+00	t
9002	22.5	2026-02-03 10:29:11.596+00	t
9003	22.25	2026-02-03 10:29:14.632+00	t
9007	22.25	2026-02-03 10:29:26.703+00	t
9017	21.975	2026-02-03 10:29:56.941+00	t
9022	22.5	2026-02-03 10:30:12.025+00	t
9023	22.25	2026-02-03 10:30:15.037+00	t
9032	22.225	2026-02-03 10:30:42.245+00	t
9037	22.225	2026-02-03 10:30:57.381+00	t
9042	22.225	2026-02-03 10:31:12.441+00	t
10610	22.175	2026-02-03 11:50:17.048+00	t
10614	22.175	2026-02-03 11:50:29.099+00	t
10619	22.175	2026-02-03 11:50:44.137+00	t
10624	22.175	2026-02-03 11:50:59.226+00	t
10629	22.175	2026-02-03 11:51:14.264+00	t
10633	22.175	2026-02-03 11:51:26.315+00	t
10638	21.675	2026-02-03 11:51:41.403+00	t
10643	22.175	2026-02-03 11:51:56.441+00	t
10648	21.675	2026-02-03 11:52:11.53+00	t
10652	22.175	2026-02-03 11:52:23.581+00	t
11293	23.1	2026-02-04 03:29:31.92+00	t
11298	23.1	2026-02-04 03:29:47.004+00	t
11303	23.1	2026-02-04 03:30:02.089+00	t
11308	23.1	2026-02-04 03:30:17.175+00	t
11312	23.1	2026-02-04 03:30:29.225+00	t
11317	23.1	2026-02-04 03:30:44.261+00	t
11322	23.1	2026-02-04 03:30:59.345+00	t
11327	23.125	2026-02-04 03:31:14.48+00	t
11336	23.125	2026-02-04 03:31:41.561+00	t
11341	23.125	2026-02-04 03:31:56.646+00	t
11346	23.125	2026-02-04 03:32:11.68+00	t
11351	23.125	2026-02-04 03:32:26.837+00	t
11355	23.125	2026-02-04 03:32:38.886+00	t
11360	23.15	2026-02-04 03:32:54.019+00	t
11365	23.375	2026-02-04 03:33:09.1+00	t
11370	23.15	2026-02-04 03:33:24.187+00	t
11374	23.4	2026-02-04 03:33:36.211+00	t
11379	23.15	2026-02-04 03:33:51.346+00	t
11384	23.4	2026-02-04 03:34:06.432+00	t
11389	23.4	2026-02-04 03:34:21.568+00	t
11393	23.4	2026-02-04 03:34:33.619+00	t
11398	23.425	2026-02-04 03:34:48.656+00	t
11403	23.4	2026-02-04 03:35:03.745+00	t
11408	23.175	2026-02-04 03:35:18.807+00	t
11412	23.425	2026-02-04 03:35:30.858+00	t
11417	23.425	2026-02-04 03:35:45.92+00	t
11422	23.425	2026-02-04 03:36:00.981+00	t
11427	23.425	2026-02-04 03:36:16.117+00	t
11436	23.425	2026-02-04 03:36:43.254+00	t
11441	23.675	2026-02-04 03:36:58.293+00	t
11446	23.425	2026-02-04 03:37:13.382+00	t
11451	23.45	2026-02-04 03:37:28.421+00	t
11455	23.7	2026-02-04 03:37:40.519+00	t
11460	23.7	2026-02-04 03:37:55.655+00	t
11465	23.7	2026-02-04 03:38:10.74+00	t
11470	23.7	2026-02-04 03:38:25.924+00	t
11474	23.7	2026-02-04 03:38:38.022+00	t
11479	23.7	2026-02-04 03:38:53.157+00	t
11484	23.7	2026-02-04 03:39:08.243+00	t
11489	23.7	2026-02-04 03:39:23.378+00	t
11493	23.45	2026-02-04 03:39:35.428+00	t
8644	22.475	2026-02-03 10:11:10.458+00	t
8654	22.975	2026-02-03 10:11:40.722+00	t
8659	22.95	2026-02-03 10:11:55.901+00	t
8666	22.95	2026-02-03 10:12:17.102+00	t
8670	22.95	2026-02-03 10:12:29.195+00	t
8678	22.925	2026-02-03 10:12:53.43+00	t
8681	22.925	2026-02-03 10:13:02.495+00	t
8686	22.425	2026-02-03 10:13:17.578+00	t
8688	22.925	2026-02-03 10:13:23.649+00	t
8697	22.925	2026-02-03 10:13:50.926+00	t
8702	22.9	2026-02-03 10:14:06.063+00	t
8704	22.4	2026-02-03 10:14:12.087+00	t
8717	22.9	2026-02-03 10:14:51.291+00	t
8722	22.9	2026-02-03 10:15:06.397+00	t
8724	22.9	2026-02-03 10:15:12.443+00	t
8727	22.9	2026-02-03 10:15:21.505+00	t
8732	22.875	2026-02-03 10:15:36.587+00	t
8734	22.375	2026-02-03 10:15:42.612+00	t
8742	22.875	2026-02-03 10:16:06.809+00	t
8747	22.375	2026-02-03 10:16:21.896+00	t
8751	22.875	2026-02-03 10:16:33.947+00	t
8756	22.375	2026-02-03 10:16:48.984+00	t
8758	22.875	2026-02-03 10:16:55.009+00	t
8762	22.85	2026-02-03 10:17:07.058+00	t
8769	22.85	2026-02-03 10:17:28.144+00	t
8772	22.85	2026-02-03 10:17:37.218+00	t
8781	22.1	2026-02-03 10:18:04.361+00	t
8786	22.6	2026-02-03 10:18:19.471+00	t
8790	22.85	2026-02-03 10:18:31.52+00	t
8792	22.6	2026-02-03 10:18:37.544+00	t
8798	22.35	2026-02-03 10:18:55.617+00	t
8801	22.1	2026-02-03 10:19:04.628+00	t
8806	22.825	2026-02-03 10:19:19.689+00	t
8808	22.825	2026-02-03 10:19:25.763+00	t
8813	22.575	2026-02-03 10:19:40.847+00	t
8821	22.825	2026-02-03 10:20:04.968+00	t
8827	22.575	2026-02-03 10:20:23.09+00	t
8832	22.575	2026-02-03 10:20:38.2+00	t
8836	22.825	2026-02-03 10:20:50.247+00	t
8840	22.55	2026-02-03 10:21:02.292+00	t
8844	22.55	2026-02-03 10:21:14.389+00	t
8850	22.55	2026-02-03 10:21:32.509+00	t
8855	22.55	2026-02-03 10:21:47.616+00	t
8861	22.05	2026-02-03 10:22:05.733+00	t
8875	22.025	2026-02-03 10:22:48.017+00	t
8877	22.275	2026-02-03 10:22:54.063+00	t
8886	22.025	2026-02-03 10:23:21.242+00	t
8897	22.525	2026-02-03 10:23:54.494+00	t
8902	22.275	2026-02-03 10:24:09.577+00	t
8907	22.025	2026-02-03 10:24:24.635+00	t
8911	22.525	2026-02-03 10:24:36.732+00	t
8916	22.5	2026-02-03 10:24:51.862+00	t
8918	22.525	2026-02-03 10:24:57.886+00	t
8920	22.525	2026-02-03 10:25:03.911+00	t
8923	22.525	2026-02-03 10:25:12.944+00	t
8929	22.525	2026-02-03 10:25:31.089+00	t
8930	22.525	2026-02-03 10:25:34.099+00	t
8935	22.25	2026-02-03 10:25:49.184+00	t
8939	22.5	2026-02-03 10:26:01.256+00	t
8940	22.5	2026-02-03 10:26:04.292+00	t
8945	22.0	2026-02-03 10:26:19.399+00	t
8949	22.5	2026-02-03 10:26:31.471+00	t
8950	22.5	2026-02-03 10:26:34.482+00	t
8955	22.25	2026-02-03 10:26:49.614+00	t
8959	22.5	2026-02-03 10:27:01.707+00	t
8960	22.25	2026-02-03 10:27:04.744+00	t
8964	22.25	2026-02-03 10:27:16.814+00	t
8968	22.5	2026-02-03 10:27:28.908+00	t
8974	22.5	2026-02-03 10:27:47.025+00	t
8982	22.5	2026-02-03 10:28:11.216+00	t
8983	22.25	2026-02-03 10:28:14.226+00	t
8997	22.5	2026-02-03 10:28:56.537+00	t
9006	22.25	2026-02-03 10:29:23.716+00	t
9009	22.25	2026-02-03 10:29:32.749+00	t
9010	22.0	2026-02-03 10:29:35.786+00	t
9015	22.5	2026-02-03 10:29:50.893+00	t
9020	22.25	2026-02-03 10:30:05.976+00	t
9024	22.25	2026-02-03 10:30:18.074+00	t
9028	22.475	2026-02-03 10:30:30.146+00	t
9033	22.225	2026-02-03 10:30:45.282+00	t
9038	22.225	2026-02-03 10:31:00.367+00	t
9043	22.225	2026-02-03 10:31:15.478+00	t
10656	21.7	2026-02-04 02:57:26.844+00	t
10657	21.7	2026-02-04 02:57:29.879+00	t
10658	21.7	2026-02-04 02:57:32.913+00	t
10660	21.7	2026-02-04 02:57:39.006+00	t
10663	21.7	2026-02-04 02:57:48.044+00	t
10664	21.7	2026-02-04 02:57:51.079+00	t
10678	21.675	2026-02-04 02:58:33.437+00	t
10680	21.675	2026-02-04 02:58:39.51+00	t
10685	21.675	2026-02-04 02:58:54.638+00	t
10690	21.675	2026-02-04 02:59:09.818+00	t
10700	21.675	2026-02-04 02:59:39.983+00	t
10705	21.675	2026-02-04 02:59:55.114+00	t
10710	21.675	2026-02-04 03:00:10.242+00	t
10720	21.65	2026-02-04 03:00:40.508+00	t
10725	21.65	2026-02-04 03:00:55.689+00	t
10731	21.675	2026-02-04 03:01:13.81+00	t
10733	21.65	2026-02-04 03:01:19.881+00	t
10735	21.65	2026-02-04 03:01:25.952+00	t
10740	21.4	2026-02-04 03:01:41.135+00	t
10745	21.65	2026-02-04 03:01:56.218+00	t
10753	21.675	2026-02-04 03:02:20.455+00	t
10755	21.425	2026-02-04 03:02:26.481+00	t
10764	21.675	2026-02-04 03:02:53.704+00	t
10766	21.675	2026-02-04 03:02:59.726+00	t
10771	21.675	2026-02-04 03:03:14.857+00	t
10776	21.675	2026-02-04 03:03:29.987+00	t
10781	21.675	2026-02-04 03:03:45.118+00	t
10787	21.675	2026-02-04 03:04:03.285+00	t
10789	21.675	2026-02-04 03:04:09.308+00	t
10794	21.675	2026-02-04 03:04:24.39+00	t
10797	21.675	2026-02-04 03:04:33.448+00	t
10799	21.675	2026-02-04 03:04:39.521+00	t
10804	21.675	2026-02-04 03:04:54.649+00	t
10813	21.675	2026-02-04 03:05:21.923+00	t
10815	21.675	2026-02-04 03:05:27.994+00	t
10817	21.675	2026-02-04 03:05:34.017+00	t
10823	21.675	2026-02-04 03:05:52.184+00	t
10828	21.7	2026-02-04 03:06:07.316+00	t
10833	21.7	2026-02-04 03:06:22.398+00	t
10837	21.7	2026-02-04 03:06:34.493+00	t
11304	23.1	2026-02-04 03:30:05.126+00	t
11309	23.1	2026-02-04 03:30:20.163+00	t
11313	23.1	2026-02-04 03:30:32.212+00	t
11318	23.1	2026-02-04 03:30:47.273+00	t
11323	23.1	2026-02-04 03:31:02.383+00	t
11328	23.125	2026-02-04 03:31:17.466+00	t
11332	23.125	2026-02-04 03:31:29.514+00	t
11337	23.125	2026-02-04 03:31:44.598+00	t
11342	23.125	2026-02-04 03:31:59.633+00	t
11347	23.125	2026-02-04 03:32:14.716+00	t
11356	23.125	2026-02-04 03:32:41.922+00	t
11361	23.125	2026-02-04 03:32:57.005+00	t
11366	23.375	2026-02-04 03:33:12.139+00	t
11371	23.15	2026-02-04 03:33:27.175+00	t
8645	22.975	2026-02-03 10:11:13.496+00	t
8647	22.975	2026-02-03 10:11:19.519+00	t
8651	22.475	2026-02-03 10:11:31.663+00	t
8652	22.975	2026-02-03 10:11:34.65+00	t
8655	22.975	2026-02-03 10:11:43.757+00	t
8657	22.975	2026-02-03 10:11:49.829+00	t
8661	22.95	2026-02-03 10:12:01.972+00	t
8662	22.95	2026-02-03 10:12:05.008+00	t
8665	22.95	2026-02-03 10:12:14.067+00	t
8667	22.95	2026-02-03 10:12:20.138+00	t
8675	22.95	2026-02-03 10:12:44.374+00	t
8677	22.95	2026-02-03 10:12:50.419+00	t
8679	22.925	2026-02-03 10:12:56.421+00	t
8680	22.925	2026-02-03 10:12:59.459+00	t
8683	22.925	2026-02-03 10:13:08.52+00	t
8685	22.925	2026-02-03 10:13:14.542+00	t
8691	22.425	2026-02-03 10:13:32.71+00	t
8696	22.425	2026-02-03 10:13:47.889+00	t
8698	22.925	2026-02-03 10:13:53.964+00	t
8707	22.9	2026-02-03 10:14:21.097+00	t
8710	22.9	2026-02-03 10:14:30.183+00	t
8713	22.9	2026-02-03 10:14:39.243+00	t
8715	22.9	2026-02-03 10:14:45.267+00	t
8720	22.9	2026-02-03 10:15:00.35+00	t
8723	22.4	2026-02-03 10:15:09.407+00	t
8726	22.9	2026-02-03 10:15:18.466+00	t
8729	22.9	2026-02-03 10:15:27.527+00	t
8730	22.9	2026-02-03 10:15:30.563+00	t
8733	22.875	2026-02-03 10:15:39.575+00	t
8735	22.875	2026-02-03 10:15:45.649+00	t
8739	22.875	2026-02-03 10:15:57.748+00	t
8744	22.875	2026-02-03 10:16:12.833+00	t
8749	22.875	2026-02-03 10:16:27.921+00	t
8750	22.875	2026-02-03 10:16:30.909+00	t
8753	22.875	2026-02-03 10:16:39.972+00	t
8755	22.875	2026-02-03 10:16:45.996+00	t
8759	22.875	2026-02-03 10:16:58.046+00	t
8760	22.875	2026-02-03 10:17:01.034+00	t
8763	22.85	2026-02-03 10:17:10.096+00	t
8766	22.85	2026-02-03 10:17:19.126+00	t
8770	22.6	2026-02-03 10:17:31.181+00	t
8773	22.85	2026-02-03 10:17:40.216+00	t
8775	22.85	2026-02-03 10:17:46.241+00	t
8780	22.85	2026-02-03 10:18:01.35+00	t
8782	22.85	2026-02-03 10:18:07.398+00	t
8794	22.85	2026-02-03 10:18:43.568+00	t
8802	22.825	2026-02-03 10:19:07.666+00	t
8807	22.575	2026-02-03 10:19:22.726+00	t
8811	22.575	2026-02-03 10:19:34.799+00	t
8816	22.825	2026-02-03 10:19:49.908+00	t
8822	22.825	2026-02-03 10:20:08.005+00	t
8826	22.575	2026-02-03 10:20:20.053+00	t
8829	22.575	2026-02-03 10:20:29.163+00	t
8833	22.575	2026-02-03 10:20:41.186+00	t
8839	22.55	2026-02-03 10:20:59.281+00	t
8843	22.55	2026-02-03 10:21:11.351+00	t
8849	22.8	2026-02-03 10:21:29.471+00	t
8854	22.55	2026-02-03 10:21:44.579+00	t
8857	22.55	2026-02-03 10:21:53.639+00	t
8863	22.05	2026-02-03 10:22:11.779+00	t
8864	22.525	2026-02-03 10:22:14.817+00	t
8869	22.525	2026-02-03 10:22:29.901+00	t
8871	22.525	2026-02-03 10:22:35.924+00	t
8879	22.525	2026-02-03 10:23:00.137+00	t
8881	22.525	2026-02-03 10:23:06.16+00	t
8888	22.775	2026-02-03 10:23:27.29+00	t
8890	22.025	2026-02-03 10:23:33.313+00	t
8896	22.525	2026-02-03 10:23:51.457+00	t
8901	22.525	2026-02-03 10:24:06.54+00	t
8906	22.275	2026-02-03 10:24:21.648+00	t
8910	22.525	2026-02-03 10:24:33.694+00	t
8915	22.525	2026-02-03 10:24:48.826+00	t
8917	22.525	2026-02-03 10:24:54.849+00	t
8933	22.5	2026-02-03 10:25:43.161+00	t
8943	22.5	2026-02-03 10:26:13.375+00	t
8952	22.0	2026-02-03 10:26:40.53+00	t
8961	22.25	2026-02-03 10:27:07.73+00	t
8967	22.5	2026-02-03 10:27:25.87+00	t
8971	22.0	2026-02-03 10:27:37.967+00	t
8978	22.5	2026-02-03 10:27:59.145+00	t
8984	22.5	2026-02-03 10:28:17.262+00	t
8988	22.5	2026-02-03 10:28:29.332+00	t
8994	22.25	2026-02-03 10:28:47.452+00	t
8999	22.5	2026-02-03 10:29:02.585+00	t
9000	22.5	2026-02-03 10:29:05.572+00	t
9005	22.25	2026-02-03 10:29:20.68+00	t
9008	22.5	2026-02-03 10:29:29.739+00	t
9012	22.0	2026-02-03 10:29:41.832+00	t
9013	22.25	2026-02-03 10:29:44.869+00	t
9018	22.25	2026-02-03 10:29:59.929+00	t
9026	21.975	2026-02-03 10:30:24.122+00	t
9030	22.225	2026-02-03 10:30:36.171+00	t
9035	22.225	2026-02-03 10:30:51.355+00	t
9040	22.225	2026-02-03 10:31:06.416+00	t
10659	21.7	2026-02-04 02:57:35.949+00	t
10669	21.675	2026-02-04 02:58:06.261+00	t
10670	21.675	2026-02-04 02:58:09.296+00	t
10673	21.7	2026-02-04 02:58:18.357+00	t
10675	21.675	2026-02-04 02:58:24.379+00	t
10681	21.675	2026-02-04 02:58:42.545+00	t
10683	21.675	2026-02-04 02:58:48.616+00	t
10688	21.675	2026-02-04 02:59:03.747+00	t
10697	21.675	2026-02-04 02:59:30.923+00	t
10702	21.675	2026-02-04 02:59:46.054+00	t
10707	21.65	2026-02-04 03:00:01.185+00	t
10712	21.65	2026-02-04 03:00:16.316+00	t
10716	21.65	2026-02-04 03:00:28.413+00	t
10719	21.65	2026-02-04 03:00:37.472+00	t
10730	21.65	2026-02-04 03:01:10.823+00	t
10743	21.65	2026-02-04 03:01:50.197+00	t
10748	21.675	2026-02-04 03:02:05.325+00	t
10754	21.675	2026-02-04 03:02:23.442+00	t
10758	21.65	2026-02-04 03:02:35.538+00	t
10763	21.675	2026-02-04 03:02:50.667+00	t
10768	21.675	2026-02-04 03:03:05.75+00	t
10778	21.675	2026-02-04 03:03:36.058+00	t
10786	21.675	2026-02-04 03:04:00.248+00	t
10791	21.675	2026-02-04 03:04:15.33+00	t
10796	21.675	2026-02-04 03:04:30.461+00	t
10801	21.675	2026-02-04 03:04:45.591+00	t
10807	21.675	2026-02-04 03:05:03.757+00	t
10809	21.675	2026-02-04 03:05:09.828+00	t
10814	21.675	2026-02-04 03:05:24.959+00	t
10820	21.7	2026-02-04 03:05:43.078+00	t
10822	21.675	2026-02-04 03:05:49.149+00	t
10825	21.675	2026-02-04 03:05:58.207+00	t
10827	21.95	2026-02-04 03:06:04.279+00	t
10835	21.7	2026-02-04 03:06:28.469+00	t
10838	21.7	2026-02-04 03:06:37.529+00	t
11375	23.15	2026-02-04 03:33:39.248+00	t
11380	23.4	2026-02-04 03:33:54.383+00	t
11385	23.15	2026-02-04 03:34:09.47+00	t
11390	23.4	2026-02-04 03:34:24.555+00	t
11394	23.4	2026-02-04 03:34:36.606+00	t
11399	23.425	2026-02-04 03:34:51.695+00	t
11404	23.65	2026-02-04 03:35:06.733+00	t
8646	22.975	2026-02-03 10:11:16.482+00	t
8650	22.975	2026-02-03 10:11:28.625+00	t
8656	22.975	2026-02-03 10:11:46.793+00	t
8663	22.95	2026-02-03 10:12:07.994+00	t
8668	22.95	2026-02-03 10:12:23.173+00	t
8669	22.95	2026-02-03 10:12:26.209+00	t
8674	22.95	2026-02-03 10:12:41.338+00	t
8676	22.95	2026-02-03 10:12:47.36+00	t
8682	22.425	2026-02-03 10:13:05.483+00	t
8687	22.925	2026-02-03 10:13:20.614+00	t
8689	22.925	2026-02-03 10:13:26.687+00	t
8690	22.925	2026-02-03 10:13:29.673+00	t
8693	22.425	2026-02-03 10:13:38.78+00	t
8695	22.925	2026-02-03 10:13:44.853+00	t
8700	22.925	2026-02-03 10:14:00.037+00	t
8703	22.9	2026-02-03 10:14:09.048+00	t
8705	22.9	2026-02-03 10:14:15.073+00	t
8712	22.9	2026-02-03 10:14:36.206+00	t
8714	22.9	2026-02-03 10:14:42.229+00	t
8719	22.9	2026-02-03 10:14:57.314+00	t
8721	22.9	2026-02-03 10:15:03.36+00	t
8728	22.9	2026-02-03 10:15:24.49+00	t
8731	22.9	2026-02-03 10:15:33.55+00	t
8736	22.875	2026-02-03 10:15:48.686+00	t
8738	22.875	2026-02-03 10:15:54.71+00	t
8740	22.875	2026-02-03 10:16:00.735+00	t
8743	22.875	2026-02-03 10:16:09.845+00	t
8745	22.875	2026-02-03 10:16:15.871+00	t
8748	22.875	2026-02-03 10:16:24.884+00	t
8752	22.875	2026-02-03 10:16:36.934+00	t
8757	22.625	2026-02-03 10:16:52.021+00	t
8764	22.85	2026-02-03 10:17:13.083+00	t
8767	22.85	2026-02-03 10:17:22.12+00	t
8768	22.85	2026-02-03 10:17:25.157+00	t
8774	22.35	2026-02-03 10:17:43.255+00	t
8777	22.35	2026-02-03 10:17:52.265+00	t
8779	22.85	2026-02-03 10:17:58.313+00	t
8784	22.85	2026-02-03 10:18:13.447+00	t
8787	22.85	2026-02-03 10:18:22.457+00	t
8788	22.35	2026-02-03 10:18:25.495+00	t
8793	22.85	2026-02-03 10:18:40.53+00	t
8795	22.6	2026-02-03 10:18:46.555+00	t
8796	22.35	2026-02-03 10:18:49.592+00	t
8797	22.85	2026-02-03 10:18:52.579+00	t
8799	22.85	2026-02-03 10:18:58.604+00	t
8800	22.6	2026-02-03 10:19:01.641+00	t
8803	22.575	2026-02-03 10:19:10.652+00	t
8804	22.825	2026-02-03 10:19:13.69+00	t
8810	22.575	2026-02-03 10:19:31.787+00	t
8815	22.075	2026-02-03 10:19:46.87+00	t
8817	22.575	2026-02-03 10:19:52.945+00	t
8818	22.825	2026-02-03 10:19:55.932+00	t
8819	22.575	2026-02-03 10:19:58.969+00	t
8823	22.575	2026-02-03 10:20:10.993+00	t
8825	22.825	2026-02-03 10:20:17.016+00	t
8828	22.575	2026-02-03 10:20:26.127+00	t
8830	22.825	2026-02-03 10:20:32.15+00	t
8834	22.575	2026-02-03 10:20:44.199+00	t
8835	22.825	2026-02-03 10:20:47.21+00	t
8838	22.8	2026-02-03 10:20:56.245+00	t
8842	22.55	2026-02-03 10:21:08.365+00	t
8845	22.05	2026-02-03 10:21:17.4+00	t
8847	22.55	2026-02-03 10:21:23.424+00	t
8848	22.55	2026-02-03 10:21:26.46+00	t
8851	22.55	2026-02-03 10:21:35.52+00	t
8852	22.8	2026-02-03 10:21:38.556+00	t
8856	22.55	2026-02-03 10:21:50.652+00	t
8858	22.8	2026-02-03 10:21:56.675+00	t
8860	22.05	2026-02-03 10:22:02.722+00	t
8862	22.05	2026-02-03 10:22:08.769+00	t
8866	22.775	2026-02-03 10:22:20.84+00	t
8867	22.525	2026-02-03 10:22:23.877+00	t
8868	22.525	2026-02-03 10:22:26.864+00	t
8870	22.775	2026-02-03 10:22:32.938+00	t
8872	22.025	2026-02-03 10:22:38.96+00	t
8873	22.525	2026-02-03 10:22:41.971+00	t
8876	22.525	2026-02-03 10:22:51.054+00	t
8878	22.025	2026-02-03 10:22:57.1+00	t
8880	22.525	2026-02-03 10:23:03.123+00	t
8883	22.525	2026-02-03 10:23:12.183+00	t
8885	22.525	2026-02-03 10:23:18.256+00	t
8887	22.025	2026-02-03 10:23:24.278+00	t
8889	22.525	2026-02-03 10:23:30.327+00	t
8891	22.525	2026-02-03 10:23:36.351+00	t
8892	22.025	2026-02-03 10:23:39.387+00	t
8894	22.525	2026-02-03 10:23:45.411+00	t
8898	22.275	2026-02-03 10:23:57.48+00	t
8899	22.525	2026-02-03 10:24:00.519+00	t
8903	22.525	2026-02-03 10:24:12.564+00	t
8904	22.525	2026-02-03 10:24:15.6+00	t
8908	22.75	2026-02-03 10:24:27.672+00	t
8912	22.525	2026-02-03 10:24:39.742+00	t
8913	22.775	2026-02-03 10:24:42.778+00	t
8919	22.525	2026-02-03 10:25:00.873+00	t
8921	22.525	2026-02-03 10:25:06.897+00	t
8922	22.525	2026-02-03 10:25:09.934+00	t
8924	22.525	2026-02-03 10:25:15.982+00	t
8926	22.525	2026-02-03 10:25:22.005+00	t
8927	22.275	2026-02-03 10:25:25.041+00	t
8928	22.5	2026-02-03 10:25:28.053+00	t
8931	22.0	2026-02-03 10:25:37.137+00	t
8934	22.75	2026-02-03 10:25:46.148+00	t
8936	22.5	2026-02-03 10:25:52.195+00	t
8937	22.5	2026-02-03 10:25:55.233+00	t
8938	22.5	2026-02-03 10:25:58.269+00	t
8942	22.5	2026-02-03 10:26:10.339+00	t
8944	22.5	2026-02-03 10:26:16.362+00	t
8948	22.5	2026-02-03 10:26:28.434+00	t
8953	22.5	2026-02-03 10:26:43.566+00	t
8954	22.5	2026-02-03 10:26:46.578+00	t
8958	22.0	2026-02-03 10:26:58.671+00	t
8963	22.5	2026-02-03 10:27:13.778+00	t
8965	22.5	2026-02-03 10:27:19.824+00	t
8972	22.25	2026-02-03 10:27:40.979+00	t
8973	22.5	2026-02-03 10:27:44.015+00	t
8976	22.5	2026-02-03 10:27:53.072+00	t
8977	22.5	2026-02-03 10:27:56.108+00	t
8981	22.5	2026-02-03 10:28:08.18+00	t
8986	22.5	2026-02-03 10:28:23.309+00	t
8987	22.0	2026-02-03 10:28:26.345+00	t
8989	22.25	2026-02-03 10:28:32.369+00	t
8990	22.25	2026-02-03 10:28:35.381+00	t
8991	22.25	2026-02-03 10:28:38.418+00	t
8995	22.5	2026-02-03 10:28:50.489+00	t
8996	22.5	2026-02-03 10:28:53.501+00	t
9001	22.5	2026-02-03 10:29:08.611+00	t
9004	22.0	2026-02-03 10:29:17.643+00	t
9011	22.25	2026-02-03 10:29:38.796+00	t
9014	22.5	2026-02-03 10:29:47.855+00	t
9016	22.225	2026-02-03 10:29:53.904+00	t
9019	22.25	2026-02-03 10:30:02.965+00	t
9021	22.25	2026-02-03 10:30:09.014+00	t
9025	22.225	2026-02-03 10:30:21.085+00	t
9027	21.975	2026-02-03 10:30:27.158+00	t
9029	22.225	2026-02-03 10:30:33.183+00	t
9031	22.475	2026-02-03 10:30:39.209+00	t
9034	22.475	2026-02-03 10:30:48.318+00	t
9039	22.225	2026-02-03 10:31:03.405+00	t
9044	22.225	2026-02-03 10:31:18.466+00	t
10661	21.7	2026-02-04 02:57:42.018+00	t
10667	21.7	2026-02-04 02:58:00.188+00	t
10668	21.7	2026-02-04 02:58:03.224+00	t
10672	21.675	2026-02-04 02:58:15.318+00	t
10676	21.675	2026-02-04 02:58:27.415+00	t
10679	21.675	2026-02-04 02:58:36.475+00	t
10684	21.675	2026-02-04 02:58:51.652+00	t
10686	21.675	2026-02-04 02:58:57.676+00	t
10689	21.675	2026-02-04 02:59:06.782+00	t
10694	21.675	2026-02-04 02:59:21.864+00	t
10698	21.425	2026-02-04 02:59:33.961+00	t
10711	21.65	2026-02-04 03:00:13.279+00	t
10713	21.65	2026-02-04 03:00:19.353+00	t
10715	21.4	2026-02-04 03:00:25.426+00	t
10721	21.65	2026-02-04 03:00:43.543+00	t
10723	21.65	2026-02-04 03:00:49.616+00	t
10728	21.65	2026-02-04 03:01:04.798+00	t
10734	21.65	2026-02-04 03:01:22.917+00	t
10738	21.65	2026-02-04 03:01:35.062+00	t
10744	21.65	2026-02-04 03:01:53.183+00	t
10746	21.4	2026-02-04 03:01:59.254+00	t
10751	21.675	2026-02-04 03:02:14.384+00	t
10756	21.675	2026-02-04 03:02:29.466+00	t
10761	21.675	2026-02-04 03:02:44.645+00	t
10770	21.675	2026-02-04 03:03:11.821+00	t
10772	21.675	2026-02-04 03:03:17.844+00	t
10780	21.675	2026-02-04 03:03:42.082+00	t
10782	21.675	2026-02-04 03:03:48.153+00	t
10785	21.675	2026-02-04 03:03:57.211+00	t
10793	21.675	2026-02-04 03:04:21.354+00	t
10795	21.675	2026-02-04 03:04:27.426+00	t
10800	21.675	2026-02-04 03:04:42.556+00	t
10802	21.675	2026-02-04 03:04:48.627+00	t
10805	21.675	2026-02-04 03:04:57.686+00	t
10810	21.675	2026-02-04 03:05:12.864+00	t
10812	21.675	2026-02-04 03:05:18.888+00	t
10819	21.7	2026-02-04 03:05:40.042+00	t
10824	21.675	2026-02-04 03:05:55.171+00	t
10830	21.95	2026-02-04 03:06:13.341+00	t
10832	21.7	2026-02-04 03:06:19.363+00	t
11409	23.425	2026-02-04 03:35:21.795+00	t
11413	23.175	2026-02-04 03:35:33.845+00	t
11418	23.175	2026-02-04 03:35:48.907+00	t
11423	23.425	2026-02-04 03:36:04.018+00	t
11428	23.425	2026-02-04 03:36:19.104+00	t
11432	23.425	2026-02-04 03:36:31.204+00	t
11437	23.425	2026-02-04 03:36:46.242+00	t
11442	23.675	2026-02-04 03:37:01.331+00	t
11447	23.7	2026-02-04 03:37:16.369+00	t
11456	23.7	2026-02-04 03:37:43.555+00	t
11461	23.45	2026-02-04 03:37:58.642+00	t
11466	23.45	2026-02-04 03:38:13.777+00	t
11471	23.7	2026-02-04 03:38:28.961+00	t
11475	23.7	2026-02-04 03:38:41.059+00	t
11480	23.7	2026-02-04 03:38:56.195+00	t
11485	23.7	2026-02-04 03:39:11.282+00	t
11490	23.7	2026-02-04 03:39:26.366+00	t
11494	23.45	2026-02-04 03:39:38.464+00	t
11499	23.7	2026-02-04 03:39:53.551+00	t
11504	23.7	2026-02-04 03:40:08.637+00	t
11509	23.725	2026-02-04 03:40:23.772+00	t
11513	23.725	2026-02-04 03:40:35.919+00	t
11518	23.725	2026-02-04 03:40:51.005+00	t
11523	23.725	2026-02-04 03:41:06.092+00	t
11528	23.725	2026-02-04 03:41:21.18+00	t
11532	23.725	2026-02-04 03:41:33.231+00	t
11537	23.725	2026-02-04 03:41:48.316+00	t
11542	23.725	2026-02-04 03:42:03.5+00	t
11547	23.725	2026-02-04 03:42:18.635+00	t
11556	23.725	2026-02-04 03:42:45.866+00	t
11561	23.725	2026-02-04 03:43:01.001+00	t
11566	23.725	2026-02-04 03:43:16.089+00	t
11571	23.75	2026-02-04 03:43:31.22+00	t
11575	23.75	2026-02-04 03:43:43.316+00	t
11580	23.75	2026-02-04 03:43:58.397+00	t
11585	23.75	2026-02-04 03:44:13.478+00	t
11590	23.75	2026-02-04 03:44:28.586+00	t
11594	24.0	2026-02-04 03:44:40.656+00	t
11599	23.75	2026-02-04 03:44:55.763+00	t
11604	23.75	2026-02-04 03:45:10.896+00	t
11609	23.75	2026-02-04 03:45:25.955+00	t
11613	23.75	2026-02-04 03:45:38.05+00	t
11618	24.0	2026-02-04 03:45:53.179+00	t
11623	24.0	2026-02-04 03:46:08.309+00	t
11628	23.75	2026-02-04 03:46:23.391+00	t
11632	24.025	2026-02-04 03:46:35.488+00	t
11637	23.75	2026-02-04 03:46:50.57+00	t
11642	24.025	2026-02-04 03:47:05.704+00	t
11647	23.775	2026-02-04 03:47:20.766+00	t
11651	23.775	2026-02-04 03:47:32.913+00	t
11656	24.275	2026-02-04 03:47:47.951+00	t
11661	24.025	2026-02-04 03:48:03.064+00	t
11666	24.275	2026-02-04 03:48:18.25+00	t
11678	24.025	2026-02-04 03:48:54.421+00	t
11683	23.775	2026-02-04 03:49:09.507+00	t
11688	24.275	2026-02-04 03:49:24.689+00	t
11692	24.025	2026-02-04 03:49:36.783+00	t
11697	24.3	2026-02-04 03:49:51.843+00	t
11702	24.025	2026-02-04 03:50:06.975+00	t
11707	24.275	2026-02-04 03:50:22.157+00	t
11711	24.05	2026-02-04 03:50:34.256+00	t
11716	24.05	2026-02-04 03:50:49.389+00	t
11721	24.05	2026-02-04 03:51:04.473+00	t
11725	24.05	2026-02-04 03:51:16.617+00	t
11726	24.05	2026-02-04 03:51:19.654+00	t
11730	24.05	2026-02-04 03:51:31.798+00	t
11734	24.05	2026-02-04 03:51:43.949+00	t
11735	24.05	2026-02-04 03:51:46.986+00	t
11739	24.05	2026-02-04 03:51:59.131+00	t
11740	24.05	2026-02-04 03:52:02.167+00	t
11744	24.05	2026-02-04 03:52:14.265+00	t
11745	24.3	2026-02-04 03:52:17.304+00	t
11749	24.05	2026-02-04 03:52:29.326+00	t
11750	24.05	2026-02-04 03:52:32.364+00	t
11753	24.075	2026-02-04 03:52:41.399+00	t
11754	24.05	2026-02-04 03:52:44.387+00	t
11758	24.05	2026-02-04 03:52:56.485+00	t
11759	24.05	2026-02-04 03:52:59.52+00	t
11760	24.05	2026-02-04 03:53:02.557+00	t
11761	24.05	2026-02-04 03:53:05.595+00	t
11762	24.3	2026-02-04 03:53:08.632+00	t
11763	24.05	2026-02-04 03:53:11.669+00	t
11764	24.05	2026-02-04 03:53:14.706+00	t
11765	24.05	2026-02-04 03:53:17.744+00	t
11766	24.05	2026-02-04 03:53:20.781+00	t
11767	24.075	2026-02-04 03:53:23.769+00	t
11768	24.075	2026-02-04 03:53:26.781+00	t
11769	24.075	2026-02-04 03:53:29.792+00	t
11770	24.075	2026-02-04 03:53:32.829+00	t
11771	24.075	2026-02-04 03:53:35.817+00	t
11772	24.075	2026-02-04 03:53:38.853+00	t
11773	24.05	2026-02-04 03:53:41.842+00	t
11774	24.05	2026-02-04 03:53:44.879+00	t
9036	22.225	2026-02-03 10:30:54.342+00	t
9041	22.225	2026-02-03 10:31:09.453+00	t
9045	21.975	2026-02-03 10:31:21.478+00	t
9046	22.225	2026-02-03 10:31:24.515+00	t
9047	22.225	2026-02-03 10:31:27.503+00	t
9048	22.475	2026-02-03 10:31:30.515+00	t
9049	22.225	2026-02-03 10:31:33.525+00	t
9050	22.225	2026-02-03 10:31:36.563+00	t
9051	22.225	2026-02-03 10:31:39.599+00	t
9052	22.225	2026-02-03 10:31:42.587+00	t
9053	22.225	2026-02-03 10:31:45.625+00	t
9054	22.225	2026-02-03 10:31:48.612+00	t
9055	22.225	2026-02-03 10:31:51.651+00	t
9056	22.225	2026-02-03 10:31:54.638+00	t
9057	22.225	2026-02-03 10:31:57.649+00	t
9058	21.975	2026-02-03 10:32:00.686+00	t
9059	22.225	2026-02-03 10:32:03.723+00	t
9060	22.225	2026-02-03 10:32:06.71+00	t
9061	22.225	2026-02-03 10:32:09.723+00	t
9062	22.225	2026-02-03 10:32:12.76+00	t
9063	22.225	2026-02-03 10:32:15.747+00	t
9064	22.225	2026-02-03 10:32:18.786+00	t
9065	22.475	2026-02-03 10:32:21.773+00	t
9066	22.475	2026-02-03 10:32:24.811+00	t
9067	22.225	2026-02-03 10:32:30.81+00	t
9068	22.225	2026-02-03 10:32:33.847+00	t
9069	22.225	2026-02-03 10:32:36.834+00	t
9070	22.225	2026-02-03 10:32:39.872+00	t
9071	22.475	2026-02-03 10:32:42.859+00	t
9072	22.225	2026-02-03 10:32:45.897+00	t
9073	21.975	2026-02-03 10:32:48.933+00	t
9074	22.225	2026-02-03 10:32:51.97+00	t
9075	21.975	2026-02-03 10:32:55.006+00	t
9076	22.225	2026-02-03 10:32:58.043+00	t
9077	22.225	2026-02-03 10:33:01.03+00	t
9078	22.225	2026-02-03 10:33:04.043+00	t
9079	22.225	2026-02-03 10:33:07.054+00	t
9080	22.225	2026-02-03 10:33:10.091+00	t
9081	22.475	2026-02-03 10:33:13.102+00	t
9082	22.225	2026-02-03 10:33:16.139+00	t
9083	22.475	2026-02-03 10:33:19.176+00	t
9084	22.225	2026-02-03 10:33:22.212+00	t
9085	22.475	2026-02-03 10:33:25.249+00	t
9086	22.225	2026-02-03 10:33:28.236+00	t
9087	22.225	2026-02-03 10:33:31.275+00	t
9088	22.225	2026-02-03 10:33:34.261+00	t
9089	22.0	2026-02-03 10:33:37.298+00	t
9090	22.25	2026-02-03 10:33:40.335+00	t
9091	22.25	2026-02-03 10:33:43.322+00	t
9092	22.25	2026-02-03 10:33:46.359+00	t
9093	22.25	2026-02-03 10:33:49.37+00	t
9094	22.225	2026-02-03 10:33:52.408+00	t
9095	22.225	2026-02-03 10:33:55.395+00	t
9096	21.975	2026-02-03 10:33:58.434+00	t
9097	22.225	2026-02-03 10:34:01.42+00	t
9098	22.225	2026-02-03 10:34:04.459+00	t
9099	21.975	2026-02-03 10:34:07.446+00	t
9100	21.975	2026-02-03 10:34:10.457+00	t
9101	21.975	2026-02-03 10:34:13.495+00	t
9102	22.225	2026-02-03 10:34:16.482+00	t
9103	22.225	2026-02-03 10:34:19.521+00	t
9104	22.25	2026-02-03 10:34:22.507+00	t
9105	22.5	2026-02-03 10:34:25.543+00	t
9106	22.25	2026-02-03 10:34:28.58+00	t
9107	22.5	2026-02-03 10:34:31.567+00	t
9108	22.25	2026-02-03 10:34:34.603+00	t
9109	22.5	2026-02-03 10:34:37.614+00	t
9110	22.25	2026-02-03 10:34:40.65+00	t
9111	22.25	2026-02-03 10:34:43.66+00	t
9112	22.225	2026-02-03 10:34:46.697+00	t
9113	21.975	2026-02-03 10:34:49.734+00	t
9114	22.225	2026-02-03 10:34:52.721+00	t
9115	22.225	2026-02-03 10:34:55.759+00	t
9116	22.475	2026-02-03 10:34:58.746+00	t
9117	22.225	2026-02-03 10:35:01.784+00	t
9118	22.225	2026-02-03 10:35:04.82+00	t
9119	22.225	2026-02-03 10:35:07.856+00	t
9120	22.475	2026-02-03 10:35:10.844+00	t
9121	22.225	2026-02-03 10:35:13.882+00	t
9122	22.475	2026-02-03 10:35:16.869+00	t
9123	22.5	2026-02-03 10:35:19.906+00	t
9124	22.5	2026-02-03 10:35:22.916+00	t
9125	22.0	2026-02-03 10:35:25.953+00	t
9126	22.5	2026-02-03 10:35:28.99+00	t
9127	22.0	2026-02-03 10:35:31.976+00	t
9128	22.25	2026-02-03 10:35:35.012+00	t
9129	22.225	2026-02-03 10:35:38.024+00	t
9130	22.225	2026-02-03 10:35:41.035+00	t
9131	22.475	2026-02-03 10:35:44.072+00	t
9132	22.475	2026-02-03 10:35:47.06+00	t
9133	22.225	2026-02-03 10:35:50.07+00	t
9134	22.475	2026-02-03 10:35:53.108+00	t
9135	22.25	2026-02-03 10:35:56.12+00	t
9136	22.25	2026-02-03 10:35:59.157+00	t
9137	21.975	2026-02-03 10:36:02.194+00	t
9138	22.0	2026-02-03 10:36:05.18+00	t
9139	22.25	2026-02-03 10:36:08.217+00	t
9140	22.25	2026-02-03 10:36:11.227+00	t
9141	22.25	2026-02-03 10:36:14.263+00	t
9142	22.0	2026-02-03 10:36:17.273+00	t
9143	22.25	2026-02-03 10:36:20.309+00	t
9144	22.5	2026-02-03 10:36:23.346+00	t
9145	22.5	2026-02-03 10:36:26.333+00	t
9146	22.0	2026-02-03 10:36:29.37+00	t
9147	22.5	2026-02-03 10:36:32.381+00	t
9148	22.25	2026-02-03 10:36:35.418+00	t
9149	22.25	2026-02-03 10:36:38.405+00	t
9150	22.5	2026-02-03 10:36:41.442+00	t
9151	22.5	2026-02-03 10:36:44.453+00	t
9152	22.0	2026-02-03 10:36:47.49+00	t
9153	22.475	2026-02-03 10:36:50.501+00	t
9154	22.5	2026-02-03 10:36:53.512+00	t
9155	22.225	2026-02-03 10:36:56.549+00	t
9156	22.225	2026-02-03 10:36:59.585+00	t
9157	22.475	2026-02-03 10:37:02.573+00	t
9158	22.475	2026-02-03 10:37:05.611+00	t
9159	22.25	2026-02-03 10:37:08.598+00	t
9160	22.0	2026-02-03 10:37:11.634+00	t
9161	22.25	2026-02-03 10:37:14.645+00	t
9162	22.25	2026-02-03 10:37:17.682+00	t
9163	22.25	2026-02-03 10:37:20.719+00	t
9164	22.25	2026-02-03 10:37:23.706+00	t
9165	22.25	2026-02-03 10:37:26.742+00	t
9166	22.25	2026-02-03 10:37:29.752+00	t
9167	22.25	2026-02-03 10:37:32.788+00	t
9168	22.25	2026-02-03 10:37:35.798+00	t
9169	22.5	2026-02-03 10:37:38.835+00	t
9170	22.25	2026-02-03 10:37:41.871+00	t
9171	22.25	2026-02-03 10:37:44.858+00	t
9172	22.25	2026-02-03 10:37:47.895+00	t
9173	22.0	2026-02-03 10:37:50.906+00	t
9174	22.475	2026-02-03 10:37:53.944+00	t
9175	22.225	2026-02-03 10:37:56.932+00	t
9176	22.225	2026-02-03 10:37:59.97+00	t
9177	22.475	2026-02-03 10:38:02.957+00	t
9178	22.225	2026-02-03 10:38:05.995+00	t
9179	22.475	2026-02-03 10:38:08.983+00	t
9183	22.25	2026-02-03 10:38:21.054+00	t
9186	22.5	2026-02-03 10:38:30.114+00	t
9190	22.25	2026-02-03 10:38:42.234+00	t
9194	22.5	2026-02-03 10:38:54.283+00	t
9198	22.475	2026-02-03 10:39:06.33+00	t
9202	22.225	2026-02-03 10:39:18.403+00	t
9209	22.25	2026-02-03 10:39:39.536+00	t
9213	22.25	2026-02-03 10:39:51.632+00	t
9217	22.225	2026-02-03 10:40:03.68+00	t
9221	22.25	2026-02-03 10:40:15.729+00	t
9225	22.25	2026-02-03 10:40:27.826+00	t
9228	22.25	2026-02-03 10:40:36.861+00	t
9232	22.25	2026-02-03 10:40:48.958+00	t
9236	22.225	2026-02-03 10:41:01.031+00	t
9240	22.475	2026-02-03 10:41:13.056+00	t
9244	22.25	2026-02-03 10:41:25.127+00	t
9247	22.25	2026-02-03 10:41:34.188+00	t
9251	22.25	2026-02-03 10:41:46.282+00	t
9255	22.25	2026-02-03 10:41:58.401+00	t
9259	22.225	2026-02-03 10:42:10.448+00	t
9263	22.25	2026-02-03 10:42:22.52+00	t
9266	22.225	2026-02-03 10:42:31.604+00	t
9270	22.25	2026-02-03 10:42:43.677+00	t
9274	22.225	2026-02-03 10:42:55.773+00	t
9278	22.0	2026-02-03 10:43:07.821+00	t
9282	22.25	2026-02-03 10:43:19.918+00	t
9289	22.0	2026-02-03 10:43:41.073+00	t
9293	22.25	2026-02-03 10:43:53.118+00	t
9297	22.5	2026-02-03 10:44:05.212+00	t
9301	22.5	2026-02-03 10:44:17.333+00	t
9308	22.5	2026-02-03 10:44:38.46+00	t
9312	22.25	2026-02-03 10:44:50.58+00	t
9316	22.25	2026-02-03 10:45:02.65+00	t
9320	22.25	2026-02-03 10:45:14.743+00	t
9324	22.25	2026-02-03 10:45:26.813+00	t
9327	22.25	2026-02-03 10:45:35.897+00	t
9331	22.25	2026-02-03 10:45:47.967+00	t
9336	22.25	2026-02-03 10:46:03.103+00	t
9358	22.225	2026-02-03 10:47:09.549+00	t
9362	22.475	2026-02-03 10:47:21.619+00	t
9364	22.5	2026-02-03 10:47:27.668+00	t
9365	22.225	2026-02-03 10:47:30.705+00	t
9367	22.25	2026-02-03 10:47:36.73+00	t
9369	22.225	2026-02-03 10:47:42.752+00	t
9378	22.5	2026-02-03 10:48:09.935+00	t
9380	22.25	2026-02-03 10:48:15.982+00	t
9382	22.5	2026-02-03 10:48:22.029+00	t
9384	22.25	2026-02-03 10:48:28.075+00	t
9385	22.25	2026-02-03 10:48:31.086+00	t
9387	22.5	2026-02-03 10:48:37.159+00	t
9389	22.25	2026-02-03 10:48:43.183+00	t
9404	22.225	2026-02-03 10:49:28.434+00	t
9405	22.225	2026-02-03 10:49:31.446+00	t
9409	22.25	2026-02-03 10:49:43.543+00	t
9416	22.25	2026-02-03 10:50:04.65+00	t
9421	22.25	2026-02-03 10:50:19.756+00	t
9423	22.225	2026-02-03 10:50:25.804+00	t
9428	22.25	2026-02-03 10:50:40.912+00	t
9430	22.5	2026-02-03 10:50:46.959+00	t
9436	22.25	2026-02-03 10:51:05.102+00	t
9439	22.25	2026-02-03 10:51:14.137+00	t
9442	22.25	2026-02-03 10:51:23.222+00	t
9445	22.225	2026-02-03 10:51:32.282+00	t
9447	22.225	2026-02-03 10:51:38.331+00	t
9454	22.225	2026-02-03 10:51:59.488+00	t
9459	22.225	2026-02-03 10:52:14.523+00	t
9462	22.225	2026-02-03 10:52:23.587+00	t
9465	22.25	2026-02-03 10:52:32.648+00	t
9467	22.25	2026-02-03 10:52:38.671+00	t
9476	22.225	2026-02-03 10:53:05.802+00	t
9478	22.225	2026-02-03 10:53:11.85+00	t
9480	22.225	2026-02-03 10:53:17.848+00	t
9481	22.225	2026-02-03 10:53:20.887+00	t
9483	22.225	2026-02-03 10:53:26.886+00	t
9486	21.975	2026-02-03 10:53:35.948+00	t
9499	22.225	2026-02-03 10:54:15.159+00	t
10662	21.7	2026-02-04 02:57:45.008+00	t
10665	21.7	2026-02-04 02:57:54.114+00	t
10677	21.675	2026-02-04 02:58:30.451+00	t
10682	21.675	2026-02-04 02:58:45.581+00	t
10691	21.675	2026-02-04 02:59:12.804+00	t
10693	21.675	2026-02-04 02:59:18.878+00	t
10695	21.675	2026-02-04 02:59:24.901+00	t
10701	21.675	2026-02-04 02:59:43.019+00	t
10703	21.675	2026-02-04 02:59:49.041+00	t
10708	21.675	2026-02-04 03:00:04.22+00	t
10714	21.65	2026-02-04 03:00:22.389+00	t
10718	21.65	2026-02-04 03:00:34.437+00	t
10724	21.65	2026-02-04 03:00:52.652+00	t
10726	21.4	2026-02-04 03:00:58.725+00	t
10736	21.65	2026-02-04 03:01:28.989+00	t
10741	21.65	2026-02-04 03:01:44.172+00	t
10747	21.425	2026-02-04 03:02:02.289+00	t
10749	21.675	2026-02-04 03:02:08.312+00	t
10752	21.675	2026-02-04 03:02:17.42+00	t
10757	21.675	2026-02-04 03:02:32.502+00	t
10759	21.65	2026-02-04 03:02:38.573+00	t
10762	21.675	2026-02-04 03:02:47.682+00	t
10767	21.675	2026-02-04 03:03:02.764+00	t
10769	21.675	2026-02-04 03:03:08.786+00	t
10774	21.675	2026-02-04 03:03:23.916+00	t
10777	21.675	2026-02-04 03:03:33.023+00	t
10779	21.675	2026-02-04 03:03:39.045+00	t
10784	21.675	2026-02-04 03:03:54.224+00	t
10792	21.675	2026-02-04 03:04:18.368+00	t
10803	21.675	2026-02-04 03:04:51.662+00	t
10808	21.675	2026-02-04 03:05:06.793+00	t
10818	21.7	2026-02-04 03:05:37.056+00	t
10826	21.7	2026-02-04 03:06:01.243+00	t
10831	21.7	2026-02-04 03:06:16.327+00	t
10836	21.7	2026-02-04 03:06:31.507+00	t
11498	23.7	2026-02-04 03:39:50.514+00	t
11503	23.7	2026-02-04 03:40:05.6+00	t
11508	23.725	2026-02-04 03:40:20.735+00	t
11512	23.725	2026-02-04 03:40:32.882+00	t
11517	23.725	2026-02-04 03:40:47.969+00	t
11522	23.725	2026-02-04 03:41:03.055+00	t
11527	23.725	2026-02-04 03:41:18.142+00	t
11536	23.725	2026-02-04 03:41:45.279+00	t
11541	23.725	2026-02-04 03:42:00.463+00	t
11546	23.725	2026-02-04 03:42:15.598+00	t
11551	23.725	2026-02-04 03:42:30.731+00	t
11555	23.725	2026-02-04 03:42:42.879+00	t
11560	23.725	2026-02-04 03:42:57.964+00	t
11565	23.725	2026-02-04 03:43:13.051+00	t
11570	23.75	2026-02-04 03:43:28.184+00	t
11574	23.75	2026-02-04 03:43:40.279+00	t
11579	23.75	2026-02-04 03:43:55.36+00	t
11584	23.75	2026-02-04 03:44:10.491+00	t
11589	23.75	2026-02-04 03:44:25.55+00	t
11593	23.75	2026-02-04 03:44:37.646+00	t
11598	23.75	2026-02-04 03:44:52.777+00	t
11603	23.75	2026-02-04 03:45:07.859+00	t
11608	23.75	2026-02-04 03:45:22.944+00	t
11612	23.75	2026-02-04 03:45:35.014+00	t
9180	22.25	2026-02-03 10:38:12.02+00	t
9184	22.25	2026-02-03 10:38:24.091+00	t
9187	22.25	2026-02-03 10:38:33.151+00	t
9191	22.225	2026-02-03 10:38:45.22+00	t
9195	22.25	2026-02-03 10:38:57.319+00	t
9199	22.25	2026-02-03 10:39:09.367+00	t
9203	22.475	2026-02-03 10:39:21.44+00	t
9206	22.25	2026-02-03 10:39:30.451+00	t
9210	22.25	2026-02-03 10:39:42.547+00	t
9214	22.25	2026-02-03 10:39:54.619+00	t
9218	22.225	2026-02-03 10:40:06.668+00	t
9222	22.25	2026-02-03 10:40:18.74+00	t
9229	22.25	2026-02-03 10:40:39.898+00	t
9233	22.475	2026-02-03 10:40:51.996+00	t
9237	22.225	2026-02-03 10:41:04.019+00	t
9241	22.225	2026-02-03 10:41:16.095+00	t
9245	22.25	2026-02-03 10:41:28.165+00	t
9248	22.25	2026-02-03 10:41:37.224+00	t
9252	22.25	2026-02-03 10:41:49.318+00	t
9256	22.5	2026-02-03 10:42:01.388+00	t
9260	22.25	2026-02-03 10:42:13.485+00	t
9264	22.25	2026-02-03 10:42:25.556+00	t
9267	22.225	2026-02-03 10:42:34.615+00	t
9271	22.5	2026-02-03 10:42:46.713+00	t
9275	22.225	2026-02-03 10:42:58.811+00	t
9279	22.25	2026-02-03 10:43:10.858+00	t
9283	22.5	2026-02-03 10:43:22.928+00	t
9286	22.25	2026-02-03 10:43:32.012+00	t
9290	22.25	2026-02-03 10:43:44.059+00	t
9294	22.25	2026-02-03 10:43:56.155+00	t
9298	22.25	2026-02-03 10:44:08.25+00	t
9302	22.25	2026-02-03 10:44:20.32+00	t
9305	22.5	2026-02-03 10:44:29.403+00	t
9309	22.25	2026-02-03 10:44:41.496+00	t
9313	22.25	2026-02-03 10:44:53.567+00	t
9317	22.25	2026-02-03 10:45:05.66+00	t
9321	22.5	2026-02-03 10:45:17.779+00	t
9325	22.25	2026-02-03 10:45:29.85+00	t
9328	22.25	2026-02-03 10:45:38.907+00	t
9332	22.25	2026-02-03 10:45:51.003+00	t
9337	22.25	2026-02-03 10:46:06.126+00	t
9340	22.5	2026-02-03 10:46:15.194+00	t
9342	22.25	2026-02-03 10:46:21.216+00	t
9344	22.25	2026-02-03 10:46:27.262+00	t
9345	22.5	2026-02-03 10:46:30.299+00	t
9347	22.25	2026-02-03 10:46:36.323+00	t
9349	22.5	2026-02-03 10:46:42.371+00	t
9352	22.25	2026-02-03 10:46:51.382+00	t
9355	22.75	2026-02-03 10:47:00.465+00	t
9357	22.25	2026-02-03 10:47:06.512+00	t
9359	22.25	2026-02-03 10:47:12.536+00	t
9361	22.25	2026-02-03 10:47:18.583+00	t
9363	22.225	2026-02-03 10:47:24.63+00	t
9371	22.25	2026-02-03 10:47:48.776+00	t
9388	22.25	2026-02-03 10:48:40.146+00	t
9390	22.5	2026-02-03 10:48:46.169+00	t
9392	22.25	2026-02-03 10:48:52.193+00	t
9394	22.5	2026-02-03 10:48:58.241+00	t
9396	22.225	2026-02-03 10:49:04.315+00	t
9403	22.25	2026-02-03 10:49:25.398+00	t
9411	22.25	2026-02-03 10:49:49.592+00	t
9413	22.25	2026-02-03 10:49:55.617+00	t
9415	22.25	2026-02-03 10:50:01.639+00	t
9417	22.25	2026-02-03 10:50:07.686+00	t
9431	22.0	2026-02-03 10:50:49.995+00	t
9433	22.25	2026-02-03 10:50:56.042+00	t
9435	22.25	2026-02-03 10:51:02.065+00	t
9437	22.25	2026-02-03 10:51:08.113+00	t
9451	22.225	2026-02-03 10:51:50.402+00	t
9453	22.225	2026-02-03 10:51:56.45+00	t
9455	22.225	2026-02-03 10:52:02.475+00	t
9457	22.225	2026-02-03 10:52:08.499+00	t
9471	22.225	2026-02-03 10:52:50.766+00	t
9473	22.225	2026-02-03 10:52:56.791+00	t
9475	21.975	2026-02-03 10:53:02.815+00	t
9479	22.225	2026-02-03 10:53:14.838+00	t
9488	22.225	2026-02-03 10:53:41.973+00	t
9490	22.225	2026-02-03 10:53:48.048+00	t
10666	21.7	2026-02-04 02:57:57.151+00	t
10671	21.675	2026-02-04 02:58:12.332+00	t
10674	21.675	2026-02-04 02:58:21.343+00	t
10687	21.675	2026-02-04 02:59:00.711+00	t
10692	21.675	2026-02-04 02:59:15.842+00	t
10696	21.675	2026-02-04 02:59:27.937+00	t
10699	21.675	2026-02-04 02:59:36.947+00	t
10704	21.675	2026-02-04 02:59:52.078+00	t
10706	21.425	2026-02-04 02:59:58.149+00	t
10709	21.675	2026-02-04 03:00:07.256+00	t
10717	21.65	2026-02-04 03:00:31.45+00	t
10722	21.65	2026-02-04 03:00:46.579+00	t
10727	21.65	2026-02-04 03:01:01.762+00	t
10729	21.65	2026-02-04 03:01:07.786+00	t
10732	21.675	2026-02-04 03:01:16.846+00	t
10737	21.65	2026-02-04 03:01:32.025+00	t
10739	21.4	2026-02-04 03:01:38.099+00	t
10742	21.65	2026-02-04 03:01:47.159+00	t
10750	21.675	2026-02-04 03:02:11.349+00	t
10760	21.65	2026-02-04 03:02:41.609+00	t
10765	21.675	2026-02-04 03:02:56.739+00	t
10773	21.675	2026-02-04 03:03:20.882+00	t
10775	21.675	2026-02-04 03:03:26.952+00	t
10783	21.675	2026-02-04 03:03:51.189+00	t
10788	21.675	2026-02-04 03:04:06.27+00	t
10790	21.675	2026-02-04 03:04:12.343+00	t
10798	21.675	2026-02-04 03:04:36.485+00	t
10806	21.675	2026-02-04 03:05:00.722+00	t
10811	21.675	2026-02-04 03:05:15.851+00	t
10816	21.7	2026-02-04 03:05:31.03+00	t
10821	21.7	2026-02-04 03:05:46.113+00	t
10829	21.7	2026-02-04 03:06:10.304+00	t
10834	21.7	2026-02-04 03:06:25.434+00	t
11549	23.725	2026-02-04 03:42:24.708+00	t
11553	23.725	2026-02-04 03:42:36.805+00	t
11558	23.725	2026-02-04 03:42:51.891+00	t
11563	23.725	2026-02-04 03:43:07.027+00	t
11568	23.725	2026-02-04 03:43:22.111+00	t
11572	23.75	2026-02-04 03:43:34.256+00	t
11577	23.75	2026-02-04 03:43:49.338+00	t
11582	23.75	2026-02-04 03:44:04.418+00	t
11587	23.75	2026-02-04 03:44:19.502+00	t
11591	23.75	2026-02-04 03:44:31.623+00	t
11596	23.75	2026-02-04 03:44:46.704+00	t
11601	23.75	2026-02-04 03:45:01.811+00	t
11606	23.75	2026-02-04 03:45:16.922+00	t
11615	23.75	2026-02-04 03:45:44.072+00	t
11620	23.75	2026-02-04 03:45:59.201+00	t
11625	23.75	2026-02-04 03:46:14.332+00	t
11630	23.775	2026-02-04 03:46:29.414+00	t
11634	23.775	2026-02-04 03:46:41.511+00	t
11639	23.775	2026-02-04 03:46:56.593+00	t
11644	23.75	2026-02-04 03:47:11.731+00	t
11649	24.025	2026-02-04 03:47:26.839+00	t
11653	24.025	2026-02-04 03:47:38.938+00	t
11658	24.025	2026-02-04 03:47:53.976+00	t
11663	24.025	2026-02-04 03:48:09.138+00	t
11668	24.025	2026-02-04 03:48:24.276+00	t
9181	22.0	2026-02-03 10:38:15.006+00	t
9185	22.25	2026-02-03 10:38:27.128+00	t
9188	22.25	2026-02-03 10:38:36.161+00	t
9192	22.225	2026-02-03 10:38:48.259+00	t
9196	22.225	2026-02-03 10:39:00.306+00	t
9200	22.225	2026-02-03 10:39:12.404+00	t
9204	22.5	2026-02-03 10:39:24.427+00	t
9207	22.25	2026-02-03 10:39:33.488+00	t
9211	22.25	2026-02-03 10:39:45.584+00	t
9215	21.975	2026-02-03 10:39:57.658+00	t
9219	22.225	2026-02-03 10:40:09.705+00	t
9223	22.225	2026-02-03 10:40:21.778+00	t
9226	22.475	2026-02-03 10:40:30.837+00	t
9230	22.25	2026-02-03 10:40:42.909+00	t
9234	22.225	2026-02-03 10:40:54.982+00	t
9238	22.225	2026-02-03 10:41:07.031+00	t
9242	22.5	2026-02-03 10:41:19.081+00	t
9249	22.25	2026-02-03 10:41:40.235+00	t
9253	22.25	2026-02-03 10:41:52.328+00	t
9257	22.25	2026-02-03 10:42:04.426+00	t
9261	22.25	2026-02-03 10:42:16.472+00	t
9265	22.25	2026-02-03 10:42:28.566+00	t
9268	22.225	2026-02-03 10:42:37.652+00	t
9272	22.225	2026-02-03 10:42:49.725+00	t
9276	22.475	2026-02-03 10:43:01.798+00	t
9280	22.25	2026-02-03 10:43:13.895+00	t
9284	22.25	2026-02-03 10:43:25.964+00	t
9287	22.25	2026-02-03 10:43:35.048+00	t
9291	22.25	2026-02-03 10:43:47.095+00	t
9295	22.25	2026-02-03 10:43:59.166+00	t
9299	22.25	2026-02-03 10:44:11.26+00	t
9303	22.25	2026-02-03 10:44:23.356+00	t
9306	22.25	2026-02-03 10:44:32.413+00	t
9310	22.25	2026-02-03 10:44:44.507+00	t
9314	22.5	2026-02-03 10:44:56.603+00	t
9318	22.25	2026-02-03 10:45:08.696+00	t
9322	22.25	2026-02-03 10:45:20.766+00	t
9330	22.25	2026-02-03 10:45:44.98+00	t
9333	22.25	2026-02-03 10:45:54.014+00	t
9334	22.25	2026-02-03 10:45:57.05+00	t
9348	22.25	2026-02-03 10:46:39.334+00	t
9360	22.5	2026-02-03 10:47:15.573+00	t
9368	22.25	2026-02-03 10:47:39.716+00	t
9372	22.225	2026-02-03 10:47:51.813+00	t
9374	22.475	2026-02-03 10:47:57.836+00	t
9376	22.225	2026-02-03 10:48:03.911+00	t
9399	22.225	2026-02-03 10:49:13.328+00	t
9402	22.5	2026-02-03 10:49:22.388+00	t
9424	22.25	2026-02-03 10:50:28.841+00	t
9426	22.25	2026-02-03 10:50:34.889+00	t
9429	22.25	2026-02-03 10:50:43.949+00	t
9444	22.225	2026-02-03 10:51:29.244+00	t
9456	22.225	2026-02-03 10:52:05.513+00	t
9458	22.225	2026-02-03 10:52:11.537+00	t
9460	22.225	2026-02-03 10:52:17.561+00	t
9469	22.25	2026-02-03 10:52:44.718+00	t
9472	22.225	2026-02-03 10:52:53.754+00	t
9487	22.225	2026-02-03 10:53:38.987+00	t
9489	22.225	2026-02-03 10:53:45.01+00	t
9492	22.225	2026-02-03 10:53:54.073+00	t
9495	22.225	2026-02-03 10:54:03.134+00	t
10839	21.7	2026-02-04 03:06:40.564+00	t
10844	21.7	2026-02-04 03:06:55.695+00	t
10852	21.7	2026-02-04 03:07:19.984+00	t
10854	21.7	2026-02-04 03:07:26.007+00	t
10863	21.725	2026-02-04 03:07:53.232+00	t
10865	21.975	2026-02-04 03:07:59.304+00	t
10868	21.975	2026-02-04 03:08:08.363+00	t
10870	21.725	2026-02-04 03:08:14.434+00	t
10876	21.725	2026-02-04 03:08:32.551+00	t
10878	21.725	2026-02-04 03:08:38.624+00	t
10881	21.975	2026-02-04 03:08:47.634+00	t
10892	22.0	2026-02-04 03:09:20.929+00	t
10894	22.0	2026-02-04 03:09:26.999+00	t
10902	22.0	2026-02-04 03:09:51.236+00	t
10907	22.025	2026-02-04 03:10:06.365+00	t
10912	22.025	2026-02-04 03:10:21.495+00	t
10914	22.025	2026-02-04 03:10:27.566+00	t
10922	22.025	2026-02-04 03:10:51.802+00	t
10927	22.025	2026-02-04 03:11:06.883+00	t
10937	22.025	2026-02-04 03:11:37.142+00	t
10945	22.05	2026-02-04 03:12:01.38+00	t
10950	22.05	2026-02-04 03:12:16.512+00	t
10955	22.075	2026-02-04 03:12:31.548+00	t
10960	22.075	2026-02-04 03:12:46.634+00	t
10968	22.075	2026-02-04 03:13:10.754+00	t
10973	22.075	2026-02-04 03:13:25.838+00	t
10978	22.075	2026-02-04 03:13:40.972+00	t
10983	22.075	2026-02-04 03:13:56.008+00	t
10988	22.075	2026-02-04 03:14:11.116+00	t
10991	22.1	2026-02-04 03:14:20.152+00	t
10993	22.1	2026-02-04 03:14:26.2+00	t
10999	22.1	2026-02-04 03:14:44.273+00	t
11004	22.1	2026-02-04 03:14:59.356+00	t
11009	22.1	2026-02-04 03:15:14.441+00	t
11018	22.125	2026-02-04 03:15:41.524+00	t
11023	22.125	2026-02-04 03:15:56.611+00	t
11028	22.375	2026-02-04 03:16:11.67+00	t
11033	22.15	2026-02-04 03:16:26.754+00	t
11037	22.15	2026-02-04 03:16:38.847+00	t
11042	22.4	2026-02-04 03:16:53.954+00	t
11047	22.15	2026-02-04 03:17:09.057+00	t
11052	22.4	2026-02-04 03:17:24.164+00	t
11056	22.175	2026-02-04 03:17:36.258+00	t
11061	22.675	2026-02-04 03:17:51.392+00	t
11066	22.425	2026-02-04 03:18:06.476+00	t
11071	22.175	2026-02-04 03:18:21.61+00	t
11075	22.675	2026-02-04 03:18:33.659+00	t
11080	22.7	2026-02-04 03:18:48.718+00	t
11085	22.7	2026-02-04 03:19:03.85+00	t
11087	22.7	2026-02-04 03:19:09.897+00	t
11089	22.7	2026-02-04 03:19:15.943+00	t
11092	22.7	2026-02-04 03:19:25.002+00	t
11096	22.7	2026-02-04 03:19:37.097+00	t
11101	22.7	2026-02-04 03:19:52.204+00	t
11106	22.7	2026-02-04 03:20:07.308+00	t
11111	22.7	2026-02-04 03:20:22.416+00	t
11115	22.7	2026-02-04 03:20:34.509+00	t
11127	22.725	2026-02-04 03:21:10.703+00	t
11129	22.725	2026-02-04 03:21:16.701+00	t
11136	22.725	2026-02-04 03:21:37.786+00	t
11137	22.725	2026-02-04 03:21:40.823+00	t
11139	22.725	2026-02-04 03:21:46.896+00	t
11148	22.75	2026-02-04 03:22:14.05+00	t
11150	22.75	2026-02-04 03:22:20.097+00	t
11152	22.75	2026-02-04 03:22:26.143+00	t
11157	22.75	2026-02-04 03:22:41.274+00	t
11163	22.75	2026-02-04 03:22:59.39+00	t
11168	22.75	2026-02-04 03:23:14.496+00	t
11177	22.775	2026-02-04 03:23:41.698+00	t
11182	22.775	2026-02-04 03:23:56.828+00	t
11187	22.775	2026-02-04 03:24:11.959+00	t
11192	22.775	2026-02-04 03:24:27.039+00	t
11196	22.775	2026-02-04 03:24:39.158+00	t
11201	22.775	2026-02-04 03:24:54.239+00	t
11205	22.775	2026-02-04 03:25:06.36+00	t
9182	22.25	2026-02-03 10:38:18.043+00	t
9189	22.0	2026-02-03 10:38:39.197+00	t
9193	22.475	2026-02-03 10:38:51.246+00	t
9197	22.225	2026-02-03 10:39:03.343+00	t
9201	22.225	2026-02-03 10:39:15.391+00	t
9205	22.25	2026-02-03 10:39:27.465+00	t
9208	22.25	2026-02-03 10:39:36.498+00	t
9212	22.25	2026-02-03 10:39:48.595+00	t
9216	22.225	2026-02-03 10:40:00.643+00	t
9220	22.25	2026-02-03 10:40:12.692+00	t
9224	22.25	2026-02-03 10:40:24.789+00	t
9227	22.25	2026-02-03 10:40:33.874+00	t
9231	22.225	2026-02-03 10:40:45.946+00	t
9235	22.225	2026-02-03 10:40:57.994+00	t
9239	22.225	2026-02-03 10:41:10.069+00	t
9243	22.5	2026-02-03 10:41:22.117+00	t
9246	22.25	2026-02-03 10:41:31.201+00	t
9250	22.5	2026-02-03 10:41:43.272+00	t
9254	22.25	2026-02-03 10:41:55.364+00	t
9258	22.25	2026-02-03 10:42:07.412+00	t
9262	22.5	2026-02-03 10:42:19.508+00	t
9269	22.475	2026-02-03 10:42:40.69+00	t
9273	22.225	2026-02-03 10:42:52.736+00	t
9277	22.225	2026-02-03 10:43:04.809+00	t
9281	22.25	2026-02-03 10:43:16.881+00	t
9285	22.25	2026-02-03 10:43:28.975+00	t
9288	22.225	2026-02-03 10:43:38.035+00	t
9292	22.25	2026-02-03 10:43:50.132+00	t
9296	22.5	2026-02-03 10:44:02.202+00	t
9300	22.5	2026-02-03 10:44:14.296+00	t
9304	22.25	2026-02-03 10:44:26.367+00	t
9307	22.25	2026-02-03 10:44:35.45+00	t
9311	22.25	2026-02-03 10:44:47.544+00	t
9315	22.0	2026-02-03 10:44:59.613+00	t
9319	22.5	2026-02-03 10:45:11.706+00	t
9323	22.0	2026-02-03 10:45:23.802+00	t
9326	22.25	2026-02-03 10:45:32.86+00	t
9329	22.5	2026-02-03 10:45:41.943+00	t
9335	22.25	2026-02-03 10:46:00.062+00	t
9338	22.25	2026-02-03 10:46:09.12+00	t
9339	22.0	2026-02-03 10:46:12.158+00	t
9341	22.25	2026-02-03 10:46:18.179+00	t
9343	22.25	2026-02-03 10:46:24.226+00	t
9346	22.25	2026-02-03 10:46:33.285+00	t
9350	22.25	2026-02-03 10:46:45.358+00	t
9351	22.25	2026-02-03 10:46:48.396+00	t
9353	22.25	2026-02-03 10:46:54.418+00	t
9354	22.25	2026-02-03 10:46:57.428+00	t
9356	22.25	2026-02-03 10:47:03.476+00	t
9366	22.225	2026-02-03 10:47:33.692+00	t
9370	22.25	2026-02-03 10:47:45.79+00	t
9373	22.225	2026-02-03 10:47:54.825+00	t
9375	22.225	2026-02-03 10:48:00.873+00	t
9377	22.5	2026-02-03 10:48:06.898+00	t
9379	22.5	2026-02-03 10:48:12.946+00	t
9381	22.0	2026-02-03 10:48:18.992+00	t
9383	22.25	2026-02-03 10:48:25.039+00	t
9386	22.5	2026-02-03 10:48:34.122+00	t
9391	22.5	2026-02-03 10:48:49.208+00	t
9393	22.25	2026-02-03 10:48:55.231+00	t
9395	22.225	2026-02-03 10:49:01.278+00	t
9397	22.225	2026-02-03 10:49:07.303+00	t
9398	22.225	2026-02-03 10:49:10.34+00	t
9400	22.25	2026-02-03 10:49:16.365+00	t
9401	22.5	2026-02-03 10:49:19.351+00	t
9406	22.225	2026-02-03 10:49:34.483+00	t
9407	22.25	2026-02-03 10:49:37.52+00	t
9408	22.25	2026-02-03 10:49:40.507+00	t
9410	22.25	2026-02-03 10:49:46.555+00	t
9412	22.25	2026-02-03 10:49:52.578+00	t
9414	22.25	2026-02-03 10:49:58.602+00	t
9418	22.5	2026-02-03 10:50:10.723+00	t
9419	22.25	2026-02-03 10:50:13.709+00	t
9420	22.5	2026-02-03 10:50:16.746+00	t
9422	22.25	2026-02-03 10:50:22.793+00	t
9425	22.25	2026-02-03 10:50:31.852+00	t
9427	22.25	2026-02-03 10:50:37.926+00	t
9432	22.25	2026-02-03 10:50:53.005+00	t
9434	22.25	2026-02-03 10:50:59.078+00	t
9438	22.25	2026-02-03 10:51:11.151+00	t
9440	22.25	2026-02-03 10:51:17.174+00	t
9441	22.25	2026-02-03 10:51:20.185+00	t
9443	22.225	2026-02-03 10:51:26.233+00	t
9446	22.225	2026-02-03 10:51:35.293+00	t
9448	22.225	2026-02-03 10:51:41.368+00	t
9449	22.25	2026-02-03 10:51:44.354+00	t
9450	22.25	2026-02-03 10:51:47.391+00	t
9452	22.225	2026-02-03 10:51:53.413+00	t
9461	22.475	2026-02-03 10:52:20.548+00	t
9463	22.225	2026-02-03 10:52:26.573+00	t
9464	22.225	2026-02-03 10:52:29.611+00	t
9466	22.25	2026-02-03 10:52:35.635+00	t
9468	22.25	2026-02-03 10:52:41.682+00	t
9470	22.225	2026-02-03 10:52:47.729+00	t
9474	22.225	2026-02-03 10:52:59.778+00	t
9477	22.475	2026-02-03 10:53:08.813+00	t
9482	22.225	2026-02-03 10:53:23.874+00	t
9484	22.225	2026-02-03 10:53:29.923+00	t
9485	22.225	2026-02-03 10:53:32.96+00	t
9491	22.225	2026-02-03 10:53:51.035+00	t
9493	22.225	2026-02-03 10:53:57.06+00	t
9494	22.225	2026-02-03 10:54:00.097+00	t
9496	22.225	2026-02-03 10:54:06.122+00	t
9497	21.975	2026-02-03 10:54:09.133+00	t
9498	22.225	2026-02-03 10:54:12.171+00	t
9500	22.225	2026-02-03 10:54:18.17+00	t
10840	21.7	2026-02-04 03:06:43.6+00	t
10842	21.7	2026-02-04 03:06:49.673+00	t
10847	21.95	2026-02-04 03:07:04.801+00	t
10853	21.725	2026-02-04 03:07:23.021+00	t
10857	21.725	2026-02-04 03:07:35.067+00	t
10862	21.975	2026-02-04 03:07:50.197+00	t
10867	21.725	2026-02-04 03:08:05.326+00	t
10873	21.725	2026-02-04 03:08:23.492+00	t
10877	21.975	2026-02-04 03:08:35.588+00	t
10883	22.0	2026-02-04 03:08:53.706+00	t
10885	22.0	2026-02-04 03:08:59.728+00	t
10890	22.0	2026-02-04 03:09:14.907+00	t
10895	22.0	2026-02-04 03:09:30.035+00	t
10900	22.0	2026-02-04 03:09:45.165+00	t
10905	22.0	2026-02-04 03:10:00.293+00	t
10910	22.025	2026-02-04 03:10:15.472+00	t
10917	22.025	2026-02-04 03:10:36.672+00	t
10929	22.025	2026-02-04 03:11:12.954+00	t
10938	22.05	2026-02-04 03:11:40.178+00	t
10943	22.05	2026-02-04 03:11:55.357+00	t
10949	22.05	2026-02-04 03:12:13.475+00	t
10951	22.075	2026-02-04 03:12:19.499+00	t
10958	22.075	2026-02-04 03:12:40.609+00	t
10963	22.075	2026-02-04 03:12:55.646+00	t
10969	22.075	2026-02-04 03:13:13.766+00	t
10971	22.075	2026-02-04 03:13:19.814+00	t
10982	22.075	2026-02-04 03:13:53.021+00	t
10987	22.075	2026-02-04 03:14:08.129+00	t
10989	22.1	2026-02-04 03:14:14.128+00	t
10995	22.1	2026-02-04 03:14:32.225+00	t
11775	24.075	2026-02-04 03:53:47.914+00	t
11780	24.3	2026-02-04 03:54:03.025+00	t
11785	24.3	2026-02-04 03:54:18.212+00	t
11794	24.325	2026-02-04 03:54:45.489+00	t
11799	24.05	2026-02-04 03:55:00.574+00	t
11804	24.075	2026-02-04 03:55:15.759+00	t
11809	24.325	2026-02-04 03:55:30.824+00	t
11813	24.075	2026-02-04 03:55:42.874+00	t
11818	24.325	2026-02-04 03:55:57.936+00	t
11823	24.075	2026-02-04 03:56:13.072+00	t
11828	24.075	2026-02-04 03:56:28.159+00	t
11832	24.325	2026-02-04 03:56:40.212+00	t
11837	24.325	2026-02-04 03:56:55.251+00	t
11842	24.325	2026-02-04 03:57:10.336+00	t
11847	24.325	2026-02-04 03:57:25.423+00	t
11851	24.325	2026-02-04 03:57:37.57+00	t
12626	24.875	2026-02-04 04:36:42.748+00	t
12630	24.625	2026-02-04 04:36:54.894+00	t
12635	24.625	2026-02-04 04:37:10.075+00	t
12640	24.625	2026-02-04 04:37:25.256+00	t
12645	24.625	2026-02-04 04:37:40.439+00	t
12649	24.875	2026-02-04 04:37:52.583+00	t
12654	24.875	2026-02-04 04:38:07.762+00	t
12659	24.875	2026-02-04 04:38:22.942+00	t
12664	24.875	2026-02-04 04:38:38.123+00	t
12668	24.625	2026-02-04 04:38:50.267+00	t
12673	24.625	2026-02-04 04:39:05.448+00	t
12678	24.875	2026-02-04 04:39:20.627+00	t
12683	24.375	2026-02-04 04:39:35.807+00	t
12687	24.375	2026-02-04 04:39:47.952+00	t
12692	24.875	2026-02-04 04:40:03.134+00	t
12697	24.375	2026-02-04 04:40:18.314+00	t
12702	24.875	2026-02-04 04:40:33.498+00	t
12706	24.125	2026-02-04 04:40:45.642+00	t
12711	24.375	2026-02-04 04:41:00.778+00	t
12716	24.875	2026-02-04 04:41:15.818+00	t
12721	24.625	2026-02-04 04:41:30.906+00	t
12730	24.875	2026-02-04 04:41:57.996+00	t
12735	24.875	2026-02-04 04:42:13.084+00	t
12740	24.875	2026-02-04 04:42:28.124+00	t
12745	24.875	2026-02-04 04:42:43.212+00	t
12749	24.875	2026-02-04 04:42:55.263+00	t
12754	24.625	2026-02-04 04:43:10.445+00	t
12759	24.625	2026-02-04 04:43:25.625+00	t
12760	24.625	2026-02-04 04:43:28.661+00	t
12764	24.875	2026-02-04 04:43:40.805+00	t
12765	24.875	2026-02-04 04:43:43.842+00	t
12768	24.375	2026-02-04 04:43:52.951+00	t
12769	24.625	2026-02-04 04:43:55.989+00	t
12773	24.375	2026-02-04 04:44:08.037+00	t
12774	24.375	2026-02-04 04:44:11.074+00	t
12778	24.625	2026-02-04 04:44:23.173+00	t
12779	24.625	2026-02-04 04:44:26.162+00	t
12783	24.875	2026-02-04 04:44:38.211+00	t
12784	24.625	2026-02-04 04:44:41.249+00	t
12787	24.375	2026-02-04 04:44:50.262+00	t
12788	24.125	2026-02-04 04:44:53.299+00	t
12792	24.875	2026-02-04 04:45:05.349+00	t
12793	24.625	2026-02-04 04:45:08.338+00	t
12797	24.875	2026-02-04 04:45:20.482+00	t
12798	24.875	2026-02-04 04:45:23.471+00	t
12802	24.875	2026-02-04 04:45:35.569+00	t
12803	24.875	2026-02-04 04:45:38.604+00	t
12806	24.625	2026-02-04 04:45:47.713+00	t
12807	24.875	2026-02-04 04:45:50.749+00	t
12811	24.625	2026-02-04 04:46:02.893+00	t
12812	24.875	2026-02-04 04:46:05.929+00	t
12816	24.375	2026-02-04 04:46:18.075+00	t
12817	24.375	2026-02-04 04:46:21.112+00	t
12821	24.875	2026-02-04 04:46:33.257+00	t
12822	24.875	2026-02-04 04:46:36.294+00	t
12826	24.625	2026-02-04 04:46:48.438+00	t
12830	24.875	2026-02-04 04:47:00.582+00	t
12831	24.875	2026-02-04 04:47:03.619+00	t
12835	24.875	2026-02-04 04:47:15.762+00	t
12836	24.875	2026-02-04 04:47:18.798+00	t
12840	24.625	2026-02-04 04:47:30.942+00	t
12841	24.875	2026-02-04 04:47:33.979+00	t
12845	24.875	2026-02-04 04:47:46.122+00	t
12849	24.625	2026-02-04 04:47:58.267+00	t
12850	24.625	2026-02-04 04:48:01.303+00	t
12854	24.625	2026-02-04 04:48:13.449+00	t
12855	24.875	2026-02-04 04:48:16.484+00	t
12859	24.875	2026-02-04 04:48:28.629+00	t
12860	24.375	2026-02-04 04:48:31.666+00	t
12864	24.875	2026-02-04 04:48:43.813+00	t
12868	24.875	2026-02-04 04:48:55.957+00	t
12869	24.875	2026-02-04 04:48:58.993+00	t
12873	24.875	2026-02-04 04:49:11.137+00	t
12874	24.875	2026-02-04 04:49:14.173+00	t
12878	24.875	2026-02-04 04:49:26.317+00	t
12879	24.875	2026-02-04 04:49:29.353+00	t
12883	24.625	2026-02-04 04:49:41.448+00	t
12884	24.375	2026-02-04 04:49:44.486+00	t
12887	24.625	2026-02-04 04:49:53.545+00	t
12888	24.875	2026-02-04 04:49:56.581+00	t
12892	24.875	2026-02-04 04:50:08.727+00	t
12893	24.875	2026-02-04 04:50:11.763+00	t
12897	24.875	2026-02-04 04:50:23.909+00	t
12898	24.875	2026-02-04 04:50:26.944+00	t
12902	24.875	2026-02-04 04:50:39.046+00	t
12903	24.875	2026-02-04 04:50:42.034+00	t
12906	24.875	2026-02-04 04:50:51.096+00	t
12907	24.625	2026-02-04 04:50:54.085+00	t
12911	24.875	2026-02-04 04:51:06.137+00	t
12912	24.9	2026-02-04 04:51:09.173+00	t
12916	24.375	2026-02-04 04:51:21.268+00	t
12917	24.4	2026-02-04 04:51:24.305+00	t
12921	24.9	2026-02-04 04:51:36.399+00	t
12922	24.9	2026-02-04 04:51:39.435+00	t
12925	24.875	2026-02-04 04:51:48.495+00	t
12926	24.9	2026-02-04 04:51:51.531+00	t
12930	24.9	2026-02-04 04:52:03.624+00	t
12931	24.9	2026-02-04 04:52:06.662+00	t
12935	24.9	2026-02-04 04:52:18.804+00	t
12936	24.4	2026-02-04 04:52:21.84+00	t
12940	24.9	2026-02-04 04:52:33.935+00	t
12941	24.9	2026-02-04 04:52:36.971+00	t
12945	24.9	2026-02-04 04:52:49.067+00	t
12949	24.9	2026-02-04 04:53:01.209+00	t
12950	24.9	2026-02-04 04:53:04.196+00	t
12954	24.9	2026-02-04 04:53:16.34+00	t
12955	24.9	2026-02-04 04:53:19.376+00	t
12959	24.9	2026-02-04 04:53:31.423+00	t
12960	24.9	2026-02-04 04:53:34.46+00	t
12964	24.9	2026-02-04 04:53:46.555+00	t
12968	24.9	2026-02-04 04:53:58.698+00	t
12969	24.9	2026-02-04 04:54:01.685+00	t
12973	24.4	2026-02-04 04:54:13.828+00	t
12974	24.9	2026-02-04 04:54:16.864+00	t
12978	24.9	2026-02-04 04:54:28.959+00	t
12979	24.9	2026-02-04 04:54:31.995+00	t
12983	24.9	2026-02-04 04:54:44.09+00	t
12984	24.9	2026-02-04 04:54:47.126+00	t
12987	24.4	2026-02-04 04:54:56.233+00	t
12988	24.9	2026-02-04 04:54:59.219+00	t
11776	24.05	2026-02-04 03:53:50.95+00	t
11781	24.05	2026-02-04 03:54:06.062+00	t
11786	24.05	2026-02-04 03:54:21.249+00	t
11790	24.3	2026-02-04 03:54:33.345+00	t
11795	24.325	2026-02-04 03:54:48.526+00	t
11800	24.05	2026-02-04 03:55:03.61+00	t
11805	24.075	2026-02-04 03:55:18.797+00	t
11814	24.325	2026-02-04 03:55:45.885+00	t
11819	24.325	2026-02-04 03:56:00.972+00	t
11824	24.325	2026-02-04 03:56:16.084+00	t
11829	24.075	2026-02-04 03:56:31.148+00	t
11833	24.325	2026-02-04 03:56:43.199+00	t
11838	24.325	2026-02-04 03:56:58.288+00	t
11843	24.075	2026-02-04 03:57:13.373+00	t
11848	24.075	2026-02-04 03:57:28.459+00	t
12627	24.875	2026-02-04 04:36:45.784+00	t
12632	24.375	2026-02-04 04:37:00.966+00	t
12637	24.125	2026-02-04 04:37:16.148+00	t
12642	24.375	2026-02-04 04:37:31.33+00	t
12651	24.875	2026-02-04 04:37:58.654+00	t
12656	24.375	2026-02-04 04:38:13.835+00	t
12661	24.625	2026-02-04 04:38:29.015+00	t
12670	24.625	2026-02-04 04:38:56.339+00	t
12675	24.875	2026-02-04 04:39:11.52+00	t
12680	24.875	2026-02-04 04:39:26.7+00	t
12685	24.875	2026-02-04 04:39:41.88+00	t
12689	24.875	2026-02-04 04:39:54.025+00	t
12694	24.875	2026-02-04 04:40:09.206+00	t
12699	24.375	2026-02-04 04:40:24.388+00	t
12704	24.625	2026-02-04 04:40:39.571+00	t
12708	24.375	2026-02-04 04:40:51.714+00	t
12713	24.875	2026-02-04 04:41:06.803+00	t
12718	24.875	2026-02-04 04:41:21.844+00	t
12723	24.875	2026-02-04 04:41:36.931+00	t
12727	24.625	2026-02-04 04:41:48.983+00	t
12732	24.875	2026-02-04 04:42:04.022+00	t
12737	24.375	2026-02-04 04:42:19.11+00	t
12742	24.875	2026-02-04 04:42:34.15+00	t
12746	24.875	2026-02-04 04:42:46.201+00	t
12751	24.625	2026-02-04 04:43:01.336+00	t
12756	24.875	2026-02-04 04:43:16.516+00	t
12761	24.375	2026-02-04 04:43:31.696+00	t
12770	24.375	2026-02-04 04:43:58.977+00	t
12775	24.375	2026-02-04 04:44:14.11+00	t
12780	24.625	2026-02-04 04:44:29.198+00	t
12785	24.875	2026-02-04 04:44:44.236+00	t
12789	24.125	2026-02-04 04:44:56.287+00	t
12794	24.125	2026-02-04 04:45:11.375+00	t
12799	24.875	2026-02-04 04:45:26.509+00	t
12804	24.875	2026-02-04 04:45:41.641+00	t
12808	24.375	2026-02-04 04:45:53.784+00	t
12813	24.375	2026-02-04 04:46:08.965+00	t
12818	24.625	2026-02-04 04:46:24.149+00	t
12823	24.875	2026-02-04 04:46:39.33+00	t
12827	24.875	2026-02-04 04:46:51.474+00	t
12832	24.875	2026-02-04 04:47:06.654+00	t
12837	24.875	2026-02-04 04:47:21.835+00	t
12842	24.875	2026-02-04 04:47:37.015+00	t
12846	24.875	2026-02-04 04:47:49.158+00	t
12851	24.875	2026-02-04 04:48:04.339+00	t
12856	24.875	2026-02-04 04:48:19.52+00	t
12861	24.375	2026-02-04 04:48:34.703+00	t
12865	24.875	2026-02-04 04:48:46.848+00	t
12870	24.875	2026-02-04 04:49:02.029+00	t
12875	24.875	2026-02-04 04:49:17.209+00	t
12880	24.875	2026-02-04 04:49:32.39+00	t
12889	24.375	2026-02-04 04:49:59.618+00	t
12894	24.875	2026-02-04 04:50:14.799+00	t
12899	24.375	2026-02-04 04:50:29.981+00	t
12904	24.375	2026-02-04 04:50:45.071+00	t
12908	24.875	2026-02-04 04:50:57.123+00	t
12913	24.9	2026-02-04 04:51:12.159+00	t
12918	24.9	2026-02-04 04:51:27.292+00	t
12923	24.9	2026-02-04 04:51:42.471+00	t
12927	24.65	2026-02-04 04:51:54.566+00	t
12932	24.4	2026-02-04 04:52:09.698+00	t
12937	24.4	2026-02-04 04:52:24.827+00	t
12942	24.9	2026-02-04 04:52:40.007+00	t
12946	24.9	2026-02-04 04:52:52.102+00	t
12951	24.9	2026-02-04 04:53:07.233+00	t
12956	24.9	2026-02-04 04:53:22.363+00	t
12961	24.9	2026-02-04 04:53:37.495+00	t
12965	24.9	2026-02-04 04:53:49.591+00	t
12970	24.9	2026-02-04 04:54:04.722+00	t
12975	24.9	2026-02-04 04:54:19.85+00	t
12980	24.9	2026-02-04 04:54:35.031+00	t
12989	24.4	2026-02-04 04:55:02.257+00	t
12992	24.4	2026-02-04 04:55:11.364+00	t
12994	24.4	2026-02-04 04:55:17.435+00	t
12997	24.9	2026-02-04 04:55:26.495+00	t
12999	24.9	2026-02-04 04:55:32.566+00	t
13003	24.4	2026-02-04 04:55:44.664+00	t
13007	24.9	2026-02-04 04:55:56.708+00	t
13008	24.9	2026-02-04 04:55:59.746+00	t
13012	24.9	2026-02-04 04:56:11.889+00	t
13013	24.9	2026-02-04 04:56:14.924+00	t
13017	24.9	2026-02-04 04:56:27.018+00	t
13018	24.9	2026-02-04 04:56:30.054+00	t
13022	24.9	2026-02-04 04:56:42.15+00	t
13023	24.9	2026-02-04 04:56:45.185+00	t
13026	24.9	2026-02-04 04:56:54.292+00	t
13027	24.9	2026-02-04 04:56:57.279+00	t
13031	24.9	2026-02-04 04:57:09.423+00	t
13032	24.9	2026-02-04 04:57:12.459+00	t
13036	24.9	2026-02-04 04:57:24.554+00	t
13037	24.9	2026-02-04 04:57:27.59+00	t
13041	24.9	2026-02-04 04:57:39.686+00	t
13042	24.9	2026-02-04 04:57:42.721+00	t
13045	24.9	2026-02-04 04:57:51.828+00	t
13046	24.9	2026-02-04 04:57:54.815+00	t
13050	24.9	2026-02-04 04:58:06.912+00	t
13051	24.9	2026-02-04 04:58:09.948+00	t
13055	24.9	2026-02-04 04:58:22.043+00	t
13056	24.9	2026-02-04 04:58:25.079+00	t
13060	24.9	2026-02-04 04:58:37.174+00	t
13061	24.9	2026-02-04 04:58:40.209+00	t
13065	24.9	2026-02-04 04:58:52.303+00	t
13069	24.9	2026-02-04 04:59:04.447+00	t
13070	24.9	2026-02-04 04:59:07.483+00	t
13074	24.9	2026-02-04 04:59:19.578+00	t
13075	24.9	2026-02-04 04:59:22.614+00	t
13079	24.9	2026-02-04 04:59:34.709+00	t
13080	24.9	2026-02-04 04:59:37.745+00	t
13084	24.9	2026-02-04 04:59:49.888+00	t
13088	24.9	2026-02-04 05:00:01.983+00	t
13089	24.4	2026-02-04 05:00:05.019+00	t
13093	24.9	2026-02-04 05:00:17.116+00	t
13094	24.9	2026-02-04 05:00:20.102+00	t
13098	24.9	2026-02-04 05:00:32.198+00	t
13099	24.9	2026-02-04 05:00:35.234+00	t
13103	24.9	2026-02-04 05:00:47.376+00	t
13104	24.4	2026-02-04 05:00:50.363+00	t
13107	24.4	2026-02-04 05:00:59.471+00	t
13108	24.9	2026-02-04 05:01:02.506+00	t
13112	24.9	2026-02-04 05:01:14.602+00	t
13113	24.9	2026-02-04 05:01:17.638+00	t
11777	24.05	2026-02-04 03:53:53.988+00	t
11782	24.05	2026-02-04 03:54:09.1+00	t
11787	24.05	2026-02-04 03:54:24.285+00	t
11791	24.075	2026-02-04 03:54:36.381+00	t
11796	24.075	2026-02-04 03:54:51.513+00	t
11801	24.075	2026-02-04 03:55:06.648+00	t
11806	24.075	2026-02-04 03:55:21.785+00	t
11810	24.325	2026-02-04 03:55:33.862+00	t
11815	24.075	2026-02-04 03:55:48.924+00	t
11820	24.075	2026-02-04 03:56:04.009+00	t
11825	24.075	2026-02-04 03:56:19.096+00	t
11834	24.325	2026-02-04 03:56:46.238+00	t
11839	24.575	2026-02-04 03:57:01.276+00	t
11844	24.325	2026-02-04 03:57:16.411+00	t
11849	24.075	2026-02-04 03:57:31.495+00	t
12628	24.375	2026-02-04 04:36:48.819+00	t
12633	24.875	2026-02-04 04:37:04.002+00	t
12638	24.375	2026-02-04 04:37:19.184+00	t
12643	24.625	2026-02-04 04:37:34.368+00	t
12647	24.625	2026-02-04 04:37:46.511+00	t
12652	24.875	2026-02-04 04:38:01.69+00	t
12657	24.625	2026-02-04 04:38:16.871+00	t
12662	24.625	2026-02-04 04:38:32.051+00	t
12666	24.875	2026-02-04 04:38:44.195+00	t
12671	24.625	2026-02-04 04:38:59.374+00	t
12676	24.875	2026-02-04 04:39:14.556+00	t
12681	24.875	2026-02-04 04:39:29.736+00	t
12690	24.625	2026-02-04 04:39:57.061+00	t
12695	24.875	2026-02-04 04:40:12.242+00	t
12700	24.375	2026-02-04 04:40:27.424+00	t
12705	24.625	2026-02-04 04:40:42.607+00	t
12709	24.375	2026-02-04 04:40:54.751+00	t
12714	24.875	2026-02-04 04:41:09.792+00	t
12719	24.875	2026-02-04 04:41:24.88+00	t
12724	24.875	2026-02-04 04:41:39.92+00	t
12728	24.875	2026-02-04 04:41:51.971+00	t
12733	24.125	2026-02-04 04:42:07.059+00	t
12738	24.875	2026-02-04 04:42:22.098+00	t
12743	24.375	2026-02-04 04:42:37.187+00	t
12747	24.875	2026-02-04 04:42:49.239+00	t
12752	24.875	2026-02-04 04:43:04.372+00	t
12757	24.875	2026-02-04 04:43:19.552+00	t
12762	24.875	2026-02-04 04:43:34.733+00	t
12766	24.875	2026-02-04 04:43:46.878+00	t
12771	24.625	2026-02-04 04:44:02.015+00	t
12776	24.625	2026-02-04 04:44:17.148+00	t
12781	24.875	2026-02-04 04:44:32.187+00	t
12790	24.375	2026-02-04 04:44:59.324+00	t
12795	24.625	2026-02-04 04:45:14.41+00	t
12800	24.625	2026-02-04 04:45:29.497+00	t
12805	24.625	2026-02-04 04:45:44.676+00	t
12809	24.875	2026-02-04 04:45:56.821+00	t
12814	24.625	2026-02-04 04:46:12.001+00	t
12819	24.875	2026-02-04 04:46:27.185+00	t
12824	24.875	2026-02-04 04:46:42.366+00	t
12828	24.875	2026-02-04 04:46:54.51+00	t
12833	24.875	2026-02-04 04:47:09.69+00	t
12838	24.875	2026-02-04 04:47:24.87+00	t
12843	24.875	2026-02-04 04:47:40.051+00	t
12847	24.875	2026-02-04 04:47:52.195+00	t
12852	24.375	2026-02-04 04:48:07.374+00	t
12857	24.625	2026-02-04 04:48:22.557+00	t
12862	24.875	2026-02-04 04:48:37.741+00	t
12866	24.375	2026-02-04 04:48:49.885+00	t
12871	24.875	2026-02-04 04:49:05.065+00	t
12876	24.875	2026-02-04 04:49:20.244+00	t
12881	24.9	2026-02-04 04:49:35.425+00	t
12885	24.875	2026-02-04 04:49:47.473+00	t
12890	24.875	2026-02-04 04:50:02.655+00	t
12895	24.625	2026-02-04 04:50:17.835+00	t
12900	24.875	2026-02-04 04:50:33.019+00	t
12909	24.375	2026-02-04 04:51:00.11+00	t
12914	24.4	2026-02-04 04:51:15.196+00	t
12919	24.9	2026-02-04 04:51:30.328+00	t
12924	24.9	2026-02-04 04:51:45.457+00	t
12928	24.9	2026-02-04 04:51:57.602+00	t
12933	24.9	2026-02-04 04:52:12.733+00	t
12938	24.4	2026-02-04 04:52:27.864+00	t
12943	24.9	2026-02-04 04:52:42.993+00	t
12947	24.9	2026-02-04 04:52:55.138+00	t
12952	24.9	2026-02-04 04:53:10.269+00	t
12957	24.9	2026-02-04 04:53:25.401+00	t
12962	24.9	2026-02-04 04:53:40.482+00	t
12966	24.9	2026-02-04 04:53:52.627+00	t
12971	24.9	2026-02-04 04:54:07.757+00	t
12976	24.9	2026-02-04 04:54:22.888+00	t
12981	24.9	2026-02-04 04:54:38.066+00	t
12985	24.9	2026-02-04 04:54:50.161+00	t
12990	24.9	2026-02-04 04:55:05.293+00	t
12993	24.9	2026-02-04 04:55:14.4+00	t
12995	24.4	2026-02-04 04:55:20.422+00	t
12998	24.9	2026-02-04 04:55:29.531+00	t
13000	24.9	2026-02-04 04:55:35.602+00	t
13004	24.9	2026-02-04 04:55:47.649+00	t
13009	24.9	2026-02-04 04:56:02.781+00	t
13014	24.9	2026-02-04 04:56:17.911+00	t
13019	24.9	2026-02-04 04:56:33.09+00	t
13028	24.9	2026-02-04 04:57:00.316+00	t
13033	24.4	2026-02-04 04:57:15.446+00	t
13038	24.9	2026-02-04 04:57:30.626+00	t
13043	24.9	2026-02-04 04:57:45.757+00	t
13047	24.9	2026-02-04 04:57:57.853+00	t
13052	24.9	2026-02-04 04:58:12.934+00	t
13057	24.9	2026-02-04 04:58:28.115+00	t
13062	24.9	2026-02-04 04:58:43.245+00	t
13066	24.9	2026-02-04 04:58:55.34+00	t
13071	24.9	2026-02-04 04:59:10.518+00	t
13076	24.9	2026-02-04 04:59:25.65+00	t
13081	24.4	2026-02-04 04:59:40.781+00	t
13085	24.9	2026-02-04 04:59:52.874+00	t
13090	24.9	2026-02-04 05:00:08.055+00	t
13095	24.9	2026-02-04 05:00:23.138+00	t
13100	24.9	2026-02-04 05:00:38.269+00	t
13109	24.9	2026-02-04 05:01:05.542+00	t
13111	24.9	2026-02-04 05:01:11.566+00	t
13114	24.9	2026-02-04 05:01:20.673+00	t
13115	24.9	2026-02-04 05:01:23.709+00	t
13116	24.9	2026-02-04 05:01:26.745+00	t
13117	24.9	2026-02-04 05:01:29.731+00	t
13118	24.9	2026-02-04 05:01:32.769+00	t
13119	24.9	2026-02-04 05:01:35.804+00	t
13120	24.9	2026-02-04 05:01:38.84+00	t
13121	24.9	2026-02-04 05:01:41.876+00	t
13122	24.9	2026-02-04 05:01:44.912+00	t
13123	24.9	2026-02-04 05:01:47.898+00	t
13124	24.9	2026-02-04 05:01:50.935+00	t
13125	24.9	2026-02-04 05:01:53.971+00	t
13126	24.9	2026-02-04 05:01:57.007+00	t
13127	24.9	2026-02-04 05:02:00.043+00	t
13128	24.9	2026-02-04 05:02:03.078+00	t
13129	24.9	2026-02-04 05:02:06.114+00	t
13130	24.9	2026-02-04 05:02:09.101+00	t
13131	24.9	2026-02-04 05:02:12.138+00	t
13132	24.9	2026-02-04 05:02:15.174+00	t
13133	24.9	2026-02-04 05:02:18.209+00	t
13134	24.9	2026-02-04 05:02:21.245+00	t
11778	24.05	2026-02-04 03:53:57.025+00	t
11783	24.05	2026-02-04 03:54:12.138+00	t
11788	24.3	2026-02-04 03:54:27.273+00	t
11792	24.075	2026-02-04 03:54:39.417+00	t
11797	24.325	2026-02-04 03:54:54.551+00	t
11802	24.325	2026-02-04 03:55:09.686+00	t
11807	24.325	2026-02-04 03:55:24.797+00	t
11811	24.075	2026-02-04 03:55:36.849+00	t
11816	24.325	2026-02-04 03:55:51.912+00	t
11821	24.075	2026-02-04 03:56:07.046+00	t
11826	24.575	2026-02-04 03:56:22.133+00	t
11830	24.075	2026-02-04 03:56:34.186+00	t
11835	24.075	2026-02-04 03:56:49.225+00	t
11840	24.075	2026-02-04 03:57:04.288+00	t
11845	24.075	2026-02-04 03:57:19.397+00	t
12629	24.875	2026-02-04 04:36:51.856+00	t
12634	24.625	2026-02-04 04:37:07.039+00	t
12639	24.875	2026-02-04 04:37:22.221+00	t
12644	24.875	2026-02-04 04:37:37.403+00	t
12648	24.625	2026-02-04 04:37:49.546+00	t
12653	24.875	2026-02-04 04:38:04.726+00	t
12658	24.625	2026-02-04 04:38:19.907+00	t
12663	24.625	2026-02-04 04:38:35.087+00	t
12667	24.625	2026-02-04 04:38:47.232+00	t
12672	24.875	2026-02-04 04:39:02.411+00	t
12677	24.625	2026-02-04 04:39:17.591+00	t
12682	24.875	2026-02-04 04:39:32.772+00	t
12686	24.125	2026-02-04 04:39:44.916+00	t
12691	24.875	2026-02-04 04:40:00.098+00	t
12696	24.625	2026-02-04 04:40:15.278+00	t
12701	24.125	2026-02-04 04:40:30.461+00	t
12710	24.875	2026-02-04 04:40:57.74+00	t
12715	24.875	2026-02-04 04:41:12.83+00	t
12720	24.875	2026-02-04 04:41:27.868+00	t
12725	24.875	2026-02-04 04:41:42.956+00	t
12729	24.875	2026-02-04 04:41:55.008+00	t
12734	24.875	2026-02-04 04:42:10.048+00	t
12739	24.875	2026-02-04 04:42:25.135+00	t
12744	24.875	2026-02-04 04:42:40.175+00	t
12748	24.625	2026-02-04 04:42:52.227+00	t
12753	24.625	2026-02-04 04:43:07.409+00	t
12758	24.625	2026-02-04 04:43:22.588+00	t
12763	24.875	2026-02-04 04:43:37.769+00	t
12767	24.375	2026-02-04 04:43:49.914+00	t
12772	24.375	2026-02-04 04:44:05.001+00	t
12777	24.375	2026-02-04 04:44:20.136+00	t
12782	24.625	2026-02-04 04:44:35.224+00	t
12786	24.875	2026-02-04 04:44:47.273+00	t
12791	24.875	2026-02-04 04:45:02.313+00	t
12796	24.625	2026-02-04 04:45:17.446+00	t
12801	24.875	2026-02-04 04:45:32.533+00	t
12810	24.625	2026-02-04 04:45:59.858+00	t
12815	24.875	2026-02-04 04:46:15.037+00	t
12820	24.875	2026-02-04 04:46:30.22+00	t
12825	24.875	2026-02-04 04:46:45.403+00	t
12829	24.875	2026-02-04 04:46:57.546+00	t
12834	24.875	2026-02-04 04:47:12.726+00	t
12839	24.875	2026-02-04 04:47:27.906+00	t
12844	24.875	2026-02-04 04:47:43.086+00	t
12848	24.875	2026-02-04 04:47:55.231+00	t
12853	24.375	2026-02-04 04:48:10.411+00	t
12858	24.875	2026-02-04 04:48:25.592+00	t
12863	24.875	2026-02-04 04:48:40.777+00	t
12867	24.875	2026-02-04 04:48:52.922+00	t
12872	24.875	2026-02-04 04:49:08.102+00	t
12877	24.875	2026-02-04 04:49:23.281+00	t
12882	24.9	2026-02-04 04:49:38.461+00	t
12886	24.875	2026-02-04 04:49:50.509+00	t
12891	24.875	2026-02-04 04:50:05.691+00	t
12896	24.375	2026-02-04 04:50:20.872+00	t
12901	24.875	2026-02-04 04:50:36.008+00	t
12905	24.875	2026-02-04 04:50:48.06+00	t
12910	24.875	2026-02-04 04:51:03.148+00	t
12915	24.875	2026-02-04 04:51:18.232+00	t
12920	24.9	2026-02-04 04:51:33.364+00	t
12929	24.9	2026-02-04 04:52:00.638+00	t
12934	24.9	2026-02-04 04:52:15.769+00	t
12939	24.9	2026-02-04 04:52:30.9+00	t
12944	24.9	2026-02-04 04:52:46.031+00	t
12948	24.9	2026-02-04 04:52:58.173+00	t
12953	24.9	2026-02-04 04:53:13.304+00	t
12958	24.9	2026-02-04 04:53:28.438+00	t
12963	24.9	2026-02-04 04:53:43.52+00	t
12967	24.9	2026-02-04 04:53:55.662+00	t
12972	24.9	2026-02-04 04:54:10.793+00	t
12977	24.9	2026-02-04 04:54:25.923+00	t
12982	24.9	2026-02-04 04:54:41.053+00	t
12986	24.4	2026-02-04 04:54:53.197+00	t
12991	24.9	2026-02-04 04:55:08.328+00	t
12996	24.9	2026-02-04 04:55:23.459+00	t
13001	24.9	2026-02-04 04:55:38.589+00	t
13002	24.9	2026-02-04 04:55:41.627+00	t
13005	24.9	2026-02-04 04:55:50.686+00	t
13006	24.9	2026-02-04 04:55:53.722+00	t
13010	24.9	2026-02-04 04:56:05.817+00	t
13011	24.9	2026-02-04 04:56:08.853+00	t
13015	24.9	2026-02-04 04:56:20.947+00	t
13016	24.9	2026-02-04 04:56:23.983+00	t
13020	24.9	2026-02-04 04:56:36.076+00	t
13021	24.9	2026-02-04 04:56:39.114+00	t
13024	24.9	2026-02-04 04:56:48.221+00	t
13025	24.9	2026-02-04 04:56:51.257+00	t
13029	24.9	2026-02-04 04:57:03.352+00	t
13030	24.9	2026-02-04 04:57:06.388+00	t
13034	24.9	2026-02-04 04:57:18.483+00	t
13035	24.9	2026-02-04 04:57:21.519+00	t
13039	24.9	2026-02-04 04:57:33.661+00	t
13040	24.9	2026-02-04 04:57:36.648+00	t
13044	24.9	2026-02-04 04:57:48.793+00	t
13048	24.9	2026-02-04 04:58:00.89+00	t
13049	24.9	2026-02-04 04:58:03.876+00	t
13053	24.9	2026-02-04 04:58:15.972+00	t
13054	24.9	2026-02-04 04:58:19.008+00	t
13058	24.9	2026-02-04 04:58:31.15+00	t
13059	24.9	2026-02-04 04:58:34.137+00	t
13063	24.9	2026-02-04 04:58:46.28+00	t
13064	24.4	2026-02-04 04:58:49.316+00	t
13067	24.9	2026-02-04 04:58:58.376+00	t
13068	24.4	2026-02-04 04:59:01.412+00	t
13072	24.9	2026-02-04 04:59:13.505+00	t
13073	24.9	2026-02-04 04:59:16.543+00	t
13077	24.9	2026-02-04 04:59:28.685+00	t
13078	24.9	2026-02-04 04:59:31.672+00	t
13082	24.9	2026-02-04 04:59:43.816+00	t
13083	24.9	2026-02-04 04:59:46.852+00	t
13086	24.9	2026-02-04 04:59:55.912+00	t
13087	24.9	2026-02-04 04:59:58.947+00	t
13091	24.9	2026-02-04 05:00:11.041+00	t
13092	24.4	2026-02-04 05:00:14.08+00	t
13096	24.9	2026-02-04 05:00:26.174+00	t
13097	24.9	2026-02-04 05:00:29.161+00	t
13101	24.9	2026-02-04 05:00:41.305+00	t
13102	24.9	2026-02-04 05:00:44.341+00	t
13105	24.9	2026-02-04 05:00:53.4+00	t
13106	24.9	2026-02-04 05:00:56.435+00	t
13110	24.9	2026-02-04 05:01:08.529+00	t
11779	24.05	2026-02-04 03:54:00.013+00	t
11784	24.05	2026-02-04 03:54:15.175+00	t
11789	24.05	2026-02-04 03:54:30.31+00	t
11793	24.075	2026-02-04 03:54:42.452+00	t
11798	24.325	2026-02-04 03:54:57.538+00	t
11803	24.325	2026-02-04 03:55:12.723+00	t
11808	24.075	2026-02-04 03:55:27.835+00	t
11812	24.325	2026-02-04 03:55:39.886+00	t
11817	24.325	2026-02-04 03:55:54.949+00	t
11822	24.325	2026-02-04 03:56:10.083+00	t
11827	24.325	2026-02-04 03:56:25.122+00	t
11831	24.075	2026-02-04 03:56:37.174+00	t
11836	24.075	2026-02-04 03:56:52.262+00	t
11841	24.325	2026-02-04 03:57:07.299+00	t
11846	24.075	2026-02-04 03:57:22.435+00	t
11850	24.075	2026-02-04 03:57:34.532+00	t
11852	24.075	2026-02-04 03:57:40.557+00	t
11853	24.075	2026-02-04 03:57:43.594+00	t
11854	24.075	2026-02-04 03:57:46.583+00	t
11855	24.075	2026-02-04 03:57:49.594+00	t
11856	24.075	2026-02-04 03:57:52.632+00	t
11857	24.075	2026-02-04 03:57:55.62+00	t
11858	24.075	2026-02-04 03:57:58.631+00	t
11859	24.075	2026-02-04 03:58:01.669+00	t
11860	24.325	2026-02-04 03:58:04.657+00	t
11861	24.075	2026-02-04 03:58:07.695+00	t
11862	24.575	2026-02-04 03:58:10.684+00	t
11863	24.575	2026-02-04 03:58:13.721+00	t
11864	24.325	2026-02-04 03:58:16.71+00	t
11865	24.325	2026-02-04 03:58:19.747+00	t
11866	24.075	2026-02-04 03:58:22.735+00	t
11867	24.325	2026-02-04 03:58:25.747+00	t
11868	24.575	2026-02-04 03:58:28.785+00	t
11869	24.075	2026-02-04 03:58:31.773+00	t
11870	24.075	2026-02-04 03:58:34.785+00	t
11871	24.575	2026-02-04 03:58:37.796+00	t
11872	24.325	2026-02-04 03:58:40.834+00	t
11873	24.075	2026-02-04 03:58:43.822+00	t
11874	24.075	2026-02-04 03:58:46.833+00	t
11875	24.325	2026-02-04 03:58:49.871+00	t
11876	24.075	2026-02-04 03:58:52.858+00	t
11877	24.075	2026-02-04 03:58:55.869+00	t
11878	24.075	2026-02-04 03:58:58.906+00	t
11879	24.075	2026-02-04 03:59:01.895+00	t
11880	24.075	2026-02-04 03:59:04.907+00	t
11881	24.575	2026-02-04 03:59:07.918+00	t
11882	24.575	2026-02-04 03:59:10.956+00	t
11883	24.075	2026-02-04 03:59:13.945+00	t
11884	24.575	2026-02-04 03:59:16.955+00	t
11885	24.325	2026-02-04 03:59:19.993+00	t
11886	24.325	2026-02-04 03:59:22.981+00	t
11887	24.575	2026-02-04 03:59:26.018+00	t
11888	24.325	2026-02-04 03:59:29.007+00	t
11889	24.325	2026-02-04 03:59:32.045+00	t
11890	24.325	2026-02-04 03:59:35.032+00	t
11891	24.325	2026-02-04 03:59:38.07+00	t
11892	24.325	2026-02-04 03:59:41.106+00	t
11893	24.075	2026-02-04 03:59:44.094+00	t
11894	24.325	2026-02-04 03:59:47.106+00	t
11895	24.075	2026-02-04 03:59:50.143+00	t
11896	24.325	2026-02-04 03:59:53.132+00	t
11897	24.325	2026-02-04 03:59:56.17+00	t
11898	24.325	2026-02-04 03:59:59.157+00	t
11899	24.075	2026-02-04 04:00:02.195+00	t
11900	24.075	2026-02-04 04:00:05.233+00	t
11901	24.325	2026-02-04 04:00:08.27+00	t
11902	24.325	2026-02-04 04:00:11.258+00	t
11903	24.35	2026-02-04 04:00:14.296+00	t
11904	24.1	2026-02-04 04:00:17.282+00	t
11905	24.325	2026-02-04 04:00:20.319+00	t
11906	24.075	2026-02-04 04:00:23.356+00	t
11907	24.325	2026-02-04 04:00:26.345+00	t
11908	24.075	2026-02-04 04:00:29.383+00	t
11909	24.075	2026-02-04 04:00:32.371+00	t
11910	24.075	2026-02-04 04:00:35.408+00	t
11911	24.075	2026-02-04 04:00:38.397+00	t
11912	24.325	2026-02-04 04:00:41.408+00	t
11913	24.575	2026-02-04 04:00:44.446+00	t
11914	24.575	2026-02-04 04:00:47.483+00	t
11915	24.325	2026-02-04 04:00:50.521+00	t
11916	24.575	2026-02-04 04:00:53.509+00	t
11917	24.575	2026-02-04 04:00:56.521+00	t
11918	24.075	2026-02-04 04:00:59.532+00	t
11919	24.325	2026-02-04 04:01:02.569+00	t
11920	24.575	2026-02-04 04:01:05.557+00	t
11921	24.075	2026-02-04 04:01:08.568+00	t
11922	24.075	2026-02-04 04:01:11.58+00	t
11923	24.075	2026-02-04 04:01:14.618+00	t
11924	24.325	2026-02-04 04:01:17.606+00	t
11925	24.575	2026-02-04 04:01:20.644+00	t
11926	24.575	2026-02-04 04:01:23.682+00	t
11927	24.575	2026-02-04 04:01:26.67+00	t
11928	24.075	2026-02-04 04:01:29.682+00	t
11929	24.575	2026-02-04 04:01:32.693+00	t
11930	24.075	2026-02-04 04:01:35.731+00	t
11931	24.075	2026-02-04 04:01:38.72+00	t
11932	24.075	2026-02-04 04:01:41.731+00	t
11933	24.075	2026-02-04 04:01:44.743+00	t
11934	24.075	2026-02-04 04:01:47.78+00	t
11935	24.1	2026-02-04 04:01:50.769+00	t
11936	24.575	2026-02-04 04:01:53.806+00	t
11937	24.35	2026-02-04 04:01:56.844+00	t
11938	24.1	2026-02-04 04:01:59.831+00	t
11939	24.1	2026-02-04 04:02:02.868+00	t
11940	24.35	2026-02-04 04:02:05.879+00	t
11941	24.575	2026-02-04 04:02:08.917+00	t
11942	24.1	2026-02-04 04:02:11.956+00	t
11943	24.1	2026-02-04 04:02:14.941+00	t
11944	24.075	2026-02-04 04:02:17.979+00	t
11945	24.075	2026-02-04 04:02:21.017+00	t
11946	24.325	2026-02-04 04:02:24.006+00	t
11947	24.325	2026-02-04 04:02:27.044+00	t
11948	24.575	2026-02-04 04:02:30.03+00	t
11949	24.325	2026-02-04 04:02:33.068+00	t
11950	24.075	2026-02-04 04:02:36.056+00	t
11951	24.325	2026-02-04 04:02:39.067+00	t
11952	24.35	2026-02-04 04:02:42.104+00	t
11953	24.35	2026-02-04 04:02:45.14+00	t
11954	24.6	2026-02-04 04:02:48.127+00	t
11955	24.1	2026-02-04 04:02:51.166+00	t
11956	24.35	2026-02-04 04:02:54.177+00	t
11957	24.1	2026-02-04 04:02:57.214+00	t
11958	24.35	2026-02-04 04:03:00.225+00	t
11959	24.1	2026-02-04 04:03:03.261+00	t
11960	24.1	2026-02-04 04:03:06.271+00	t
11961	24.6	2026-02-04 04:03:09.309+00	t
11962	24.1	2026-02-04 04:03:12.319+00	t
11963	24.6	2026-02-04 04:03:15.357+00	t
11964	24.1	2026-02-04 04:03:18.393+00	t
11965	24.1	2026-02-04 04:03:21.38+00	t
11966	24.35	2026-02-04 04:03:24.417+00	t
11967	24.6	2026-02-04 04:03:27.429+00	t
11968	24.6	2026-02-04 04:03:30.466+00	t
11969	24.325	2026-02-04 04:03:33.476+00	t
11970	24.6	2026-02-04 04:03:36.515+00	t
11971	24.575	2026-02-04 04:03:39.502+00	t
11972	24.075	2026-02-04 04:03:42.513+00	t
11977	24.6	2026-02-04 04:03:57.577+00	t
11982	24.1	2026-02-04 04:04:12.687+00	t
11987	24.1	2026-02-04 04:04:27.796+00	t
11991	24.1	2026-02-04 04:04:39.89+00	t
11996	24.35	2026-02-04 04:04:55+00	t
12001	24.6	2026-02-04 04:05:10.106+00	t
12006	24.6	2026-02-04 04:05:25.214+00	t
12010	24.6	2026-02-04 04:05:37.336+00	t
12015	24.6	2026-02-04 04:05:52.398+00	t
12020	24.6	2026-02-04 04:06:07.534+00	t
12025	24.6	2026-02-04 04:06:22.597+00	t
12034	24.6	2026-02-04 04:06:49.934+00	t
12039	24.125	2026-02-04 04:07:05.018+00	t
12044	24.6	2026-02-04 04:07:20.08+00	t
12049	24.125	2026-02-04 04:07:35.192+00	t
12053	24.625	2026-02-04 04:07:47.241+00	t
12058	24.625	2026-02-04 04:08:02.301+00	t
12063	24.125	2026-02-04 04:08:17.366+00	t
12068	24.625	2026-02-04 04:08:32.424+00	t
12072	24.125	2026-02-04 04:08:44.499+00	t
12077	24.625	2026-02-04 04:08:59.605+00	t
12082	24.125	2026-02-04 04:09:14.786+00	t
12087	24.125	2026-02-04 04:09:29.873+00	t
12091	24.625	2026-02-04 04:09:41.945+00	t
12096	24.125	2026-02-04 04:09:57.126+00	t
12101	24.125	2026-02-04 04:10:12.307+00	t
12106	24.625	2026-02-04 04:10:27.487+00	t
12110	24.625	2026-02-04 04:10:39.631+00	t
12115	24.125	2026-02-04 04:10:54.811+00	t
12120	24.625	2026-02-04 04:11:09.991+00	t
12125	24.625	2026-02-04 04:11:25.171+00	t
12129	24.875	2026-02-04 04:11:37.313+00	t
12134	24.625	2026-02-04 04:11:52.495+00	t
12139	24.625	2026-02-04 04:12:07.674+00	t
12144	24.625	2026-02-04 04:12:22.804+00	t
12153	24.625	2026-02-04 04:12:50.032+00	t
12158	24.625	2026-02-04 04:13:05.163+00	t
12163	24.625	2026-02-04 04:13:20.342+00	t
12168	24.625	2026-02-04 04:13:35.522+00	t
12172	24.625	2026-02-04 04:13:47.666+00	t
12177	24.625	2026-02-04 04:14:02.798+00	t
12182	24.625	2026-02-04 04:14:17.929+00	t
12187	24.625	2026-02-04 04:14:33.014+00	t
12191	24.375	2026-02-04 04:14:45.159+00	t
12196	24.625	2026-02-04 04:15:00.34+00	t
12201	24.125	2026-02-04 04:15:15.471+00	t
12206	24.875	2026-02-04 04:15:30.602+00	t
12210	24.125	2026-02-04 04:15:42.747+00	t
12215	24.125	2026-02-04 04:15:57.926+00	t
12220	24.625	2026-02-04 04:16:13.105+00	t
12225	24.625	2026-02-04 04:16:28.236+00	t
12229	24.625	2026-02-04 04:16:40.333+00	t
12234	24.625	2026-02-04 04:16:55.464+00	t
12239	24.625	2026-02-04 04:17:10.643+00	t
12244	24.875	2026-02-04 04:17:25.823+00	t
12248	24.625	2026-02-04 04:17:37.869+00	t
12253	24.625	2026-02-04 04:17:53.001+00	t
12258	24.875	2026-02-04 04:18:08.133+00	t
12263	24.375	2026-02-04 04:18:23.263+00	t
12272	24.875	2026-02-04 04:18:50.539+00	t
12277	24.625	2026-02-04 04:19:05.671+00	t
12282	24.375	2026-02-04 04:19:20.803+00	t
12287	24.375	2026-02-04 04:19:35.982+00	t
12291	24.625	2026-02-04 04:19:48.128+00	t
12296	24.375	2026-02-04 04:20:03.212+00	t
12301	24.6	2026-02-04 04:20:18.347+00	t
12306	24.875	2026-02-04 04:20:33.385+00	t
12310	24.125	2026-02-04 04:20:45.53+00	t
12315	24.625	2026-02-04 04:21:00.712+00	t
12320	24.85	2026-02-04 04:21:15.892+00	t
12325	24.1	2026-02-04 04:21:31.026+00	t
12329	24.1	2026-02-04 04:21:43.078+00	t
12334	24.35	2026-02-04 04:21:58.118+00	t
12339	24.6	2026-02-04 04:22:13.297+00	t
12344	24.1	2026-02-04 04:22:28.478+00	t
12348	24.875	2026-02-04 04:22:40.624+00	t
12353	24.625	2026-02-04 04:22:55.755+00	t
12358	24.85	2026-02-04 04:23:10.934+00	t
12363	24.6	2026-02-04 04:23:26.115+00	t
12372	24.6	2026-02-04 04:23:53.346+00	t
12377	24.6	2026-02-04 04:24:08.526+00	t
12382	24.625	2026-02-04 04:24:23.706+00	t
12387	24.6	2026-02-04 04:24:38.889+00	t
12391	24.85	2026-02-04 04:24:50.986+00	t
12396	24.6	2026-02-04 04:25:06.168+00	t
12401	24.625	2026-02-04 04:25:21.347+00	t
12406	24.6	2026-02-04 04:25:36.478+00	t
12410	24.6	2026-02-04 04:25:48.573+00	t
12415	24.375	2026-02-04 04:26:03.706+00	t
12420	24.375	2026-02-04 04:26:18.837+00	t
12425	24.625	2026-02-04 04:26:34.018+00	t
12429	24.125	2026-02-04 04:26:46.164+00	t
12434	24.125	2026-02-04 04:27:01.346+00	t
12439	24.625	2026-02-04 04:27:16.476+00	t
12444	24.125	2026-02-04 04:27:31.658+00	t
12448	24.125	2026-02-04 04:27:43.802+00	t
12453	24.625	2026-02-04 04:27:58.982+00	t
12458	24.875	2026-02-04 04:28:14.114+00	t
12463	24.625	2026-02-04 04:28:29.245+00	t
12472	24.625	2026-02-04 04:28:56.519+00	t
12477	24.375	2026-02-04 04:29:11.652+00	t
12482	24.375	2026-02-04 04:29:26.833+00	t
12487	24.125	2026-02-04 04:29:41.966+00	t
12491	24.875	2026-02-04 04:29:54.06+00	t
12496	24.625	2026-02-04 04:30:09.143+00	t
12501	24.125	2026-02-04 04:30:24.322+00	t
12506	24.625	2026-02-04 04:30:39.502+00	t
12510	24.85	2026-02-04 04:30:51.646+00	t
12515	24.625	2026-02-04 04:31:06.733+00	t
12520	24.875	2026-02-04 04:31:21.916+00	t
12525	24.375	2026-02-04 04:31:37.05+00	t
12529	24.625	2026-02-04 04:31:49.146+00	t
12534	24.125	2026-02-04 04:32:04.327+00	t
12539	24.625	2026-02-04 04:32:19.508+00	t
12544	24.375	2026-02-04 04:32:34.593+00	t
12548	24.625	2026-02-04 04:32:46.688+00	t
12553	24.625	2026-02-04 04:33:01.867+00	t
12558	24.625	2026-02-04 04:33:17+00	t
12563	24.625	2026-02-04 04:33:32.038+00	t
12567	24.125	2026-02-04 04:33:44.136+00	t
12572	24.375	2026-02-04 04:33:59.318+00	t
12577	24.625	2026-02-04 04:34:14.497+00	t
12582	24.625	2026-02-04 04:34:29.628+00	t
12591	24.625	2026-02-04 04:34:56.763+00	t
12596	24.875	2026-02-04 04:35:11.85+00	t
12601	24.125	2026-02-04 04:35:26.985+00	t
12606	24.625	2026-02-04 04:35:42.168+00	t
12610	24.375	2026-02-04 04:35:54.313+00	t
12615	24.625	2026-02-04 04:36:09.445+00	t
12620	24.125	2026-02-04 04:36:24.529+00	t
12625	24.625	2026-02-04 04:36:39.711+00	t
12631	24.375	2026-02-04 04:36:57.929+00	t
12636	24.625	2026-02-04 04:37:13.111+00	t
12641	24.875	2026-02-04 04:37:28.293+00	t
12646	24.625	2026-02-04 04:37:43.475+00	t
11973	24.575	2026-02-04 04:03:45.55+00	t
11978	24.35	2026-02-04 04:04:00.617+00	t
11983	24.6	2026-02-04 04:04:15.724+00	t
11988	24.1	2026-02-04 04:04:30.806+00	t
11992	24.1	2026-02-04 04:04:42.928+00	t
11997	24.1	2026-02-04 04:04:58.01+00	t
12002	24.6	2026-02-04 04:05:13.143+00	t
12007	24.6	2026-02-04 04:05:28.252+00	t
12011	24.6	2026-02-04 04:05:40.323+00	t
12016	24.6	2026-02-04 04:05:55.435+00	t
12021	24.6	2026-02-04 04:06:10.545+00	t
12026	24.625	2026-02-04 04:06:25.635+00	t
12030	24.625	2026-02-04 04:06:37.783+00	t
12035	24.125	2026-02-04 04:06:52.944+00	t
12040	24.625	2026-02-04 04:07:08.007+00	t
12045	24.1	2026-02-04 04:07:23.091+00	t
12054	24.625	2026-02-04 04:07:50.253+00	t
12059	24.625	2026-02-04 04:08:05.313+00	t
12064	24.625	2026-02-04 04:08:20.378+00	t
12069	24.125	2026-02-04 04:08:35.462+00	t
12073	24.625	2026-02-04 04:08:47.488+00	t
12078	24.625	2026-02-04 04:09:02.642+00	t
12083	24.625	2026-02-04 04:09:17.821+00	t
12088	24.625	2026-02-04 04:09:32.884+00	t
12092	24.125	2026-02-04 04:09:44.98+00	t
12097	24.125	2026-02-04 04:10:00.163+00	t
12102	24.125	2026-02-04 04:10:15.343+00	t
12107	24.625	2026-02-04 04:10:30.524+00	t
12111	24.125	2026-02-04 04:10:42.667+00	t
12116	24.125	2026-02-04 04:10:57.846+00	t
12121	24.625	2026-02-04 04:11:13.026+00	t
12126	24.625	2026-02-04 04:11:28.206+00	t
12130	24.125	2026-02-04 04:11:40.349+00	t
12135	24.625	2026-02-04 04:11:55.53+00	t
12140	24.625	2026-02-04 04:12:10.71+00	t
12145	24.625	2026-02-04 04:12:25.841+00	t
12149	24.125	2026-02-04 04:12:37.984+00	t
12154	24.625	2026-02-04 04:12:53.067+00	t
12159	24.625	2026-02-04 04:13:08.198+00	t
12164	24.625	2026-02-04 04:13:23.379+00	t
12173	24.625	2026-02-04 04:13:50.702+00	t
12178	24.625	2026-02-04 04:14:05.834+00	t
12183	24.625	2026-02-04 04:14:20.965+00	t
12188	24.625	2026-02-04 04:14:36.051+00	t
12192	24.875	2026-02-04 04:14:48.196+00	t
12197	24.625	2026-02-04 04:15:03.376+00	t
12202	24.625	2026-02-04 04:15:18.507+00	t
12207	24.625	2026-02-04 04:15:33.638+00	t
12211	24.125	2026-02-04 04:15:45.783+00	t
12216	24.125	2026-02-04 04:16:00.963+00	t
12221	24.625	2026-02-04 04:16:16.142+00	t
12226	24.625	2026-02-04 04:16:31.272+00	t
12230	24.625	2026-02-04 04:16:43.368+00	t
12235	24.875	2026-02-04 04:16:58.5+00	t
12240	24.625	2026-02-04 04:17:13.68+00	t
12245	24.625	2026-02-04 04:17:28.859+00	t
12249	24.375	2026-02-04 04:17:40.906+00	t
12254	24.125	2026-02-04 04:17:56.037+00	t
12259	24.875	2026-02-04 04:18:11.169+00	t
12264	24.375	2026-02-04 04:18:26.299+00	t
12268	24.875	2026-02-04 04:18:38.394+00	t
12273	24.625	2026-02-04 04:18:53.575+00	t
12278	24.125	2026-02-04 04:19:08.706+00	t
12283	24.375	2026-02-04 04:19:23.838+00	t
12292	24.125	2026-02-04 04:19:51.164+00	t
12297	24.35	2026-02-04 04:20:06.25+00	t
12302	24.35	2026-02-04 04:20:21.336+00	t
12307	24.125	2026-02-04 04:20:36.422+00	t
12311	24.35	2026-02-04 04:20:48.566+00	t
12316	24.625	2026-02-04 04:21:03.747+00	t
12321	24.6	2026-02-04 04:21:18.928+00	t
12326	24.1	2026-02-04 04:21:34.015+00	t
12330	24.85	2026-02-04 04:21:46.065+00	t
12335	24.35	2026-02-04 04:22:01.153+00	t
12340	24.6	2026-02-04 04:22:16.333+00	t
12345	24.6	2026-02-04 04:22:31.515+00	t
12349	24.875	2026-02-04 04:22:43.659+00	t
12354	24.6	2026-02-04 04:22:58.791+00	t
12359	24.6	2026-02-04 04:23:13.971+00	t
12364	24.6	2026-02-04 04:23:29.104+00	t
12368	24.1	2026-02-04 04:23:41.2+00	t
12373	24.625	2026-02-04 04:23:56.382+00	t
12378	24.1	2026-02-04 04:24:11.562+00	t
12383	24.625	2026-02-04 04:24:26.743+00	t
12392	24.6	2026-02-04 04:24:54.023+00	t
12397	24.85	2026-02-04 04:25:09.203+00	t
12402	24.375	2026-02-04 04:25:24.333+00	t
12407	24.35	2026-02-04 04:25:39.466+00	t
12411	24.6	2026-02-04 04:25:51.609+00	t
12416	24.625	2026-02-04 04:26:06.742+00	t
12421	24.625	2026-02-04 04:26:21.873+00	t
12426	24.35	2026-02-04 04:26:37.054+00	t
12430	24.625	2026-02-04 04:26:49.201+00	t
12435	24.625	2026-02-04 04:27:04.381+00	t
12440	24.625	2026-02-04 04:27:19.512+00	t
12445	24.875	2026-02-04 04:27:34.694+00	t
12449	24.625	2026-02-04 04:27:46.837+00	t
12454	24.625	2026-02-04 04:28:02.018+00	t
12459	24.625	2026-02-04 04:28:17.1+00	t
12464	24.625	2026-02-04 04:28:32.231+00	t
12468	24.125	2026-02-04 04:28:44.375+00	t
12473	24.125	2026-02-04 04:28:59.555+00	t
12478	24.125	2026-02-04 04:29:14.689+00	t
12483	24.375	2026-02-04 04:29:29.869+00	t
12492	24.625	2026-02-04 04:29:57.097+00	t
12497	24.625	2026-02-04 04:30:12.178+00	t
12502	24.375	2026-02-04 04:30:27.358+00	t
12507	24.625	2026-02-04 04:30:42.539+00	t
12511	24.35	2026-02-04 04:30:54.683+00	t
12516	24.125	2026-02-04 04:31:09.77+00	t
12521	24.625	2026-02-04 04:31:24.953+00	t
12526	24.625	2026-02-04 04:31:40.086+00	t
12530	24.375	2026-02-04 04:31:52.184+00	t
12535	24.625	2026-02-04 04:32:07.363+00	t
12540	24.375	2026-02-04 04:32:22.545+00	t
12545	24.625	2026-02-04 04:32:37.629+00	t
12549	24.625	2026-02-04 04:32:49.724+00	t
12554	24.875	2026-02-04 04:33:04.904+00	t
12559	24.875	2026-02-04 04:33:19.987+00	t
12564	24.625	2026-02-04 04:33:35.075+00	t
12568	24.125	2026-02-04 04:33:47.172+00	t
12573	24.875	2026-02-04 04:34:02.354+00	t
12578	24.375	2026-02-04 04:34:17.484+00	t
12583	24.875	2026-02-04 04:34:32.617+00	t
12587	24.625	2026-02-04 04:34:44.669+00	t
12592	24.875	2026-02-04 04:34:59.799+00	t
12597	24.125	2026-02-04 04:35:14.887+00	t
12602	24.875	2026-02-04 04:35:30.021+00	t
12611	24.625	2026-02-04 04:35:57.3+00	t
12616	24.625	2026-02-04 04:36:12.481+00	t
12621	24.125	2026-02-04 04:36:27.565+00	t
12650	24.875	2026-02-04 04:37:55.619+00	t
12655	24.875	2026-02-04 04:38:10.799+00	t
12660	24.625	2026-02-04 04:38:25.978+00	t
12665	24.125	2026-02-04 04:38:41.159+00	t
12669	24.625	2026-02-04 04:38:53.303+00	t
11974	24.575	2026-02-04 04:03:48.539+00	t
11979	24.35	2026-02-04 04:04:03.602+00	t
11984	24.6	2026-02-04 04:04:18.711+00	t
11989	24.1	2026-02-04 04:04:33.844+00	t
11993	24.6	2026-02-04 04:04:45.914+00	t
11998	24.6	2026-02-04 04:05:01.048+00	t
12003	24.35	2026-02-04 04:05:16.18+00	t
12008	24.6	2026-02-04 04:05:31.262+00	t
12012	24.6	2026-02-04 04:05:43.361+00	t
12017	24.6	2026-02-04 04:05:58.446+00	t
12022	24.1	2026-02-04 04:06:13.584+00	t
12027	24.625	2026-02-04 04:06:28.671+00	t
12031	24.125	2026-02-04 04:06:40.82+00	t
12036	24.625	2026-02-04 04:06:55.981+00	t
12041	24.125	2026-02-04 04:07:11.018+00	t
12046	24.625	2026-02-04 04:07:26.129+00	t
12050	24.625	2026-02-04 04:07:38.229+00	t
12055	24.125	2026-02-04 04:07:53.264+00	t
12060	24.125	2026-02-04 04:08:08.351+00	t
12065	24.625	2026-02-04 04:08:23.389+00	t
12074	24.625	2026-02-04 04:08:50.497+00	t
12079	24.625	2026-02-04 04:09:05.679+00	t
12084	24.625	2026-02-04 04:09:20.858+00	t
12093	24.625	2026-02-04 04:09:48.018+00	t
12098	24.125	2026-02-04 04:10:03.198+00	t
12103	24.125	2026-02-04 04:10:18.378+00	t
12108	24.375	2026-02-04 04:10:33.56+00	t
12112	24.625	2026-02-04 04:10:45.703+00	t
12117	24.625	2026-02-04 04:11:00.882+00	t
12122	24.625	2026-02-04 04:11:16.062+00	t
12127	24.125	2026-02-04 04:11:31.242+00	t
12131	24.625	2026-02-04 04:11:43.386+00	t
12136	24.625	2026-02-04 04:11:58.566+00	t
12141	24.875	2026-02-04 04:12:13.745+00	t
12146	24.625	2026-02-04 04:12:28.877+00	t
12150	24.125	2026-02-04 04:12:40.972+00	t
12155	24.625	2026-02-04 04:12:56.103+00	t
12160	24.875	2026-02-04 04:13:11.234+00	t
12165	24.625	2026-02-04 04:13:26.414+00	t
12169	24.65	2026-02-04 04:13:38.559+00	t
12174	24.625	2026-02-04 04:13:53.738+00	t
12179	24.625	2026-02-04 04:14:08.87+00	t
12184	24.875	2026-02-04 04:14:24.002+00	t
12193	24.375	2026-02-04 04:14:51.232+00	t
12198	24.875	2026-02-04 04:15:06.414+00	t
12203	24.625	2026-02-04 04:15:21.543+00	t
12208	24.375	2026-02-04 04:15:36.674+00	t
12212	24.125	2026-02-04 04:15:48.818+00	t
12217	24.625	2026-02-04 04:16:03.998+00	t
12222	24.375	2026-02-04 04:16:19.129+00	t
12227	24.125	2026-02-04 04:16:34.309+00	t
12231	24.625	2026-02-04 04:16:46.404+00	t
12236	24.125	2026-02-04 04:17:01.535+00	t
12241	24.875	2026-02-04 04:17:16.716+00	t
12246	24.125	2026-02-04 04:17:31.846+00	t
12250	24.625	2026-02-04 04:17:43.941+00	t
12255	24.625	2026-02-04 04:17:59.073+00	t
12260	24.625	2026-02-04 04:18:14.205+00	t
12265	24.625	2026-02-04 04:18:29.334+00	t
12269	24.625	2026-02-04 04:18:41.432+00	t
12274	24.625	2026-02-04 04:18:56.562+00	t
12279	24.625	2026-02-04 04:19:11.742+00	t
12284	24.125	2026-02-04 04:19:26.874+00	t
12288	24.625	2026-02-04 04:19:39.019+00	t
12293	24.875	2026-02-04 04:19:54.152+00	t
12298	24.35	2026-02-04 04:20:09.283+00	t
12303	24.6	2026-02-04 04:20:24.372+00	t
12312	24.35	2026-02-04 04:20:51.604+00	t
12317	24.375	2026-02-04 04:21:06.784+00	t
12322	24.35	2026-02-04 04:21:21.965+00	t
12327	24.6	2026-02-04 04:21:37.052+00	t
12331	24.6	2026-02-04 04:21:49.103+00	t
12336	24.375	2026-02-04 04:22:04.19+00	t
12341	24.85	2026-02-04 04:22:19.37+00	t
12346	24.625	2026-02-04 04:22:34.551+00	t
12350	24.625	2026-02-04 04:22:46.695+00	t
12355	24.1	2026-02-04 04:23:01.826+00	t
12360	24.6	2026-02-04 04:23:17.007+00	t
12365	24.85	2026-02-04 04:23:32.142+00	t
12369	24.1	2026-02-04 04:23:44.237+00	t
12374	24.625	2026-02-04 04:23:59.418+00	t
12379	24.35	2026-02-04 04:24:14.598+00	t
12384	24.375	2026-02-04 04:24:29.78+00	t
12388	24.6	2026-02-04 04:24:41.925+00	t
12393	24.6	2026-02-04 04:24:57.059+00	t
12398	24.1	2026-02-04 04:25:12.239+00	t
12403	24.875	2026-02-04 04:25:27.369+00	t
12412	24.875	2026-02-04 04:25:54.646+00	t
12417	24.625	2026-02-04 04:26:09.778+00	t
12422	24.375	2026-02-04 04:26:24.909+00	t
12427	24.625	2026-02-04 04:26:40.094+00	t
12431	24.625	2026-02-04 04:26:52.237+00	t
12436	24.375	2026-02-04 04:27:07.417+00	t
12441	24.125	2026-02-04 04:27:22.548+00	t
12446	24.625	2026-02-04 04:27:37.73+00	t
12450	24.625	2026-02-04 04:27:49.874+00	t
12455	24.625	2026-02-04 04:28:05.053+00	t
12460	24.625	2026-02-04 04:28:20.136+00	t
12465	24.375	2026-02-04 04:28:35.267+00	t
12469	24.625	2026-02-04 04:28:47.412+00	t
12474	24.625	2026-02-04 04:29:02.543+00	t
12479	24.875	2026-02-04 04:29:17.724+00	t
12484	24.625	2026-02-04 04:29:32.906+00	t
12488	24.375	2026-02-04 04:29:45.003+00	t
12493	24.125	2026-02-04 04:30:00.083+00	t
12498	24.625	2026-02-04 04:30:15.214+00	t
12503	24.625	2026-02-04 04:30:30.393+00	t
12512	24.35	2026-02-04 04:30:57.721+00	t
12517	24.125	2026-02-04 04:31:12.806+00	t
12522	24.125	2026-02-04 04:31:27.99+00	t
12531	24.625	2026-02-04 04:31:55.219+00	t
12536	24.625	2026-02-04 04:32:10.399+00	t
12541	24.875	2026-02-04 04:32:25.582+00	t
12546	24.625	2026-02-04 04:32:40.665+00	t
12550	24.625	2026-02-04 04:32:52.76+00	t
12555	24.625	2026-02-04 04:33:07.889+00	t
12560	24.625	2026-02-04 04:33:23.025+00	t
12565	24.625	2026-02-04 04:33:38.063+00	t
12569	24.125	2026-02-04 04:33:50.208+00	t
12574	24.625	2026-02-04 04:34:05.389+00	t
12579	24.375	2026-02-04 04:34:20.52+00	t
12584	24.375	2026-02-04 04:34:35.654+00	t
12588	24.875	2026-02-04 04:34:47.705+00	t
12593	24.875	2026-02-04 04:35:02.836+00	t
12598	24.125	2026-02-04 04:35:17.875+00	t
12603	24.375	2026-02-04 04:35:33.057+00	t
12607	24.125	2026-02-04 04:35:45.204+00	t
12612	24.625	2026-02-04 04:36:00.338+00	t
12617	24.875	2026-02-04 04:36:15.468+00	t
12622	24.125	2026-02-04 04:36:30.601+00	t
12674	24.625	2026-02-04 04:39:08.484+00	t
12679	24.375	2026-02-04 04:39:23.664+00	t
12684	24.625	2026-02-04 04:39:38.844+00	t
12688	24.875	2026-02-04 04:39:50.989+00	t
12693	24.125	2026-02-04 04:40:06.17+00	t
12698	24.625	2026-02-04 04:40:21.352+00	t
11975	24.325	2026-02-04 04:03:51.551+00	t
11980	24.6	2026-02-04 04:04:06.639+00	t
11985	24.6	2026-02-04 04:04:21.748+00	t
11994	24.6	2026-02-04 04:04:48.951+00	t
11999	24.35	2026-02-04 04:05:04.058+00	t
12004	24.6	2026-02-04 04:05:19.166+00	t
12009	24.6	2026-02-04 04:05:34.299+00	t
12013	24.1	2026-02-04 04:05:46.372+00	t
12018	24.6	2026-02-04 04:06:01.485+00	t
12023	24.6	2026-02-04 04:06:16.57+00	t
12028	24.625	2026-02-04 04:06:31.708+00	t
12032	24.625	2026-02-04 04:06:43.858+00	t
12037	24.625	2026-02-04 04:06:58.97+00	t
12042	24.6	2026-02-04 04:07:14.056+00	t
12047	24.125	2026-02-04 04:07:29.165+00	t
12051	24.625	2026-02-04 04:07:41.218+00	t
12056	24.625	2026-02-04 04:07:56.302+00	t
12061	24.625	2026-02-04 04:08:11.34+00	t
12066	24.6	2026-02-04 04:08:26.426+00	t
12070	24.625	2026-02-04 04:08:38.45+00	t
12075	24.625	2026-02-04 04:08:53.534+00	t
12080	24.125	2026-02-04 04:09:08.714+00	t
12085	24.625	2026-02-04 04:09:23.846+00	t
12089	24.125	2026-02-04 04:09:35.92+00	t
12094	24.125	2026-02-04 04:09:51.055+00	t
12099	24.125	2026-02-04 04:10:06.235+00	t
12104	24.125	2026-02-04 04:10:21.414+00	t
12113	24.125	2026-02-04 04:10:48.739+00	t
12118	24.625	2026-02-04 04:11:03.918+00	t
12123	24.875	2026-02-04 04:11:19.098+00	t
12128	24.875	2026-02-04 04:11:34.278+00	t
12132	24.625	2026-02-04 04:11:46.422+00	t
12137	24.125	2026-02-04 04:12:01.602+00	t
12142	24.625	2026-02-04 04:12:16.781+00	t
12147	24.625	2026-02-04 04:12:31.912+00	t
12151	24.625	2026-02-04 04:12:44.009+00	t
12156	24.625	2026-02-04 04:12:59.141+00	t
12161	24.125	2026-02-04 04:13:14.27+00	t
12166	24.625	2026-02-04 04:13:29.45+00	t
12170	24.125	2026-02-04 04:13:41.595+00	t
12175	24.125	2026-02-04 04:13:56.726+00	t
12180	24.625	2026-02-04 04:14:11.857+00	t
12185	24.625	2026-02-04 04:14:26.994+00	t
12189	24.625	2026-02-04 04:14:39.086+00	t
12194	24.625	2026-02-04 04:14:54.269+00	t
12199	24.125	2026-02-04 04:15:09.399+00	t
12204	24.125	2026-02-04 04:15:24.53+00	t
12213	24.875	2026-02-04 04:15:51.854+00	t
12218	24.625	2026-02-04 04:16:07.034+00	t
12223	24.625	2026-02-04 04:16:22.165+00	t
12228	24.125	2026-02-04 04:16:37.296+00	t
12232	24.625	2026-02-04 04:16:49.441+00	t
12237	24.375	2026-02-04 04:17:04.571+00	t
12242	24.625	2026-02-04 04:17:19.751+00	t
12247	24.625	2026-02-04 04:17:34.883+00	t
12251	24.625	2026-02-04 04:17:46.978+00	t
12256	24.625	2026-02-04 04:18:02.11+00	t
12261	24.875	2026-02-04 04:18:17.24+00	t
12266	24.625	2026-02-04 04:18:32.371+00	t
12270	24.625	2026-02-04 04:18:44.468+00	t
12275	24.875	2026-02-04 04:18:59.6+00	t
12280	24.125	2026-02-04 04:19:14.779+00	t
12285	24.125	2026-02-04 04:19:29.91+00	t
12289	24.375	2026-02-04 04:19:42.056+00	t
12294	24.625	2026-02-04 04:19:57.191+00	t
12299	24.6	2026-02-04 04:20:12.321+00	t
12304	24.6	2026-02-04 04:20:27.361+00	t
12308	24.125	2026-02-04 04:20:39.457+00	t
12313	24.1	2026-02-04 04:20:54.641+00	t
12318	24.625	2026-02-04 04:21:09.821+00	t
12323	24.85	2026-02-04 04:21:25.001+00	t
12332	24.6	2026-02-04 04:21:52.092+00	t
12337	24.35	2026-02-04 04:22:07.225+00	t
12342	24.1	2026-02-04 04:22:22.407+00	t
12347	24.625	2026-02-04 04:22:37.588+00	t
12351	24.625	2026-02-04 04:22:49.732+00	t
12356	24.6	2026-02-04 04:23:04.863+00	t
12361	24.6	2026-02-04 04:23:20.042+00	t
12366	24.35	2026-02-04 04:23:35.129+00	t
12370	24.6	2026-02-04 04:23:47.274+00	t
12375	24.6	2026-02-04 04:24:02.453+00	t
12380	24.6	2026-02-04 04:24:17.635+00	t
12385	24.125	2026-02-04 04:24:32.816+00	t
12389	24.35	2026-02-04 04:24:44.961+00	t
12394	24.6	2026-02-04 04:25:00.094+00	t
12399	24.875	2026-02-04 04:25:15.274+00	t
12404	24.6	2026-02-04 04:25:30.405+00	t
12408	24.1	2026-02-04 04:25:42.502+00	t
12413	24.125	2026-02-04 04:25:57.683+00	t
12418	24.125	2026-02-04 04:26:12.815+00	t
12423	24.125	2026-02-04 04:26:27.945+00	t
12432	24.125	2026-02-04 04:26:55.273+00	t
12437	24.625	2026-02-04 04:27:10.453+00	t
12442	24.125	2026-02-04 04:27:25.585+00	t
12447	24.125	2026-02-04 04:27:40.765+00	t
12451	24.625	2026-02-04 04:27:52.911+00	t
12456	24.625	2026-02-04 04:28:08.09+00	t
12461	24.625	2026-02-04 04:28:23.172+00	t
12466	24.625	2026-02-04 04:28:38.303+00	t
12470	24.375	2026-02-04 04:28:50.448+00	t
12475	24.625	2026-02-04 04:29:05.581+00	t
12480	24.375	2026-02-04 04:29:20.76+00	t
12485	24.375	2026-02-04 04:29:35.942+00	t
12489	24.375	2026-02-04 04:29:47.988+00	t
12494	24.625	2026-02-04 04:30:03.121+00	t
12499	24.6	2026-02-04 04:30:18.251+00	t
12504	24.625	2026-02-04 04:30:33.429+00	t
12508	24.1	2026-02-04 04:30:45.575+00	t
12513	24.1	2026-02-04 04:31:00.709+00	t
12518	24.125	2026-02-04 04:31:15.843+00	t
12523	24.875	2026-02-04 04:31:30.977+00	t
12527	24.625	2026-02-04 04:31:43.122+00	t
12532	24.625	2026-02-04 04:31:58.255+00	t
12537	24.625	2026-02-04 04:32:13.436+00	t
12542	24.6	2026-02-04 04:32:28.569+00	t
12551	24.125	2026-02-04 04:32:55.796+00	t
12556	24.625	2026-02-04 04:33:10.927+00	t
12561	24.875	2026-02-04 04:33:26.013+00	t
12566	24.625	2026-02-04 04:33:41.1+00	t
12570	24.125	2026-02-04 04:33:53.244+00	t
12575	24.125	2026-02-04 04:34:08.425+00	t
12580	24.875	2026-02-04 04:34:23.556+00	t
12585	24.625	2026-02-04 04:34:38.642+00	t
12589	24.625	2026-02-04 04:34:50.691+00	t
12594	24.875	2026-02-04 04:35:05.825+00	t
12599	24.125	2026-02-04 04:35:20.912+00	t
12604	24.375	2026-02-04 04:35:36.094+00	t
12608	24.625	2026-02-04 04:35:48.239+00	t
12613	24.375	2026-02-04 04:36:03.374+00	t
12618	24.875	2026-02-04 04:36:18.507+00	t
12623	24.125	2026-02-04 04:36:33.638+00	t
12703	24.875	2026-02-04 04:40:36.535+00	t
12707	24.875	2026-02-04 04:40:48.678+00	t
12712	24.375	2026-02-04 04:41:03.768+00	t
12717	24.875	2026-02-04 04:41:18.855+00	t
12722	24.625	2026-02-04 04:41:33.895+00	t
11976	24.075	2026-02-04 04:03:54.589+00	t
11981	24.6	2026-02-04 04:04:09.65+00	t
11986	24.6	2026-02-04 04:04:24.759+00	t
11990	24.35	2026-02-04 04:04:36.854+00	t
11995	24.1	2026-02-04 04:04:51.963+00	t
12000	24.6	2026-02-04 04:05:07.095+00	t
12005	24.35	2026-02-04 04:05:22.204+00	t
12014	24.6	2026-02-04 04:05:49.411+00	t
12019	24.1	2026-02-04 04:06:04.496+00	t
12024	24.1	2026-02-04 04:06:19.609+00	t
12029	24.625	2026-02-04 04:06:34.745+00	t
12033	24.625	2026-02-04 04:06:46.896+00	t
12038	24.625	2026-02-04 04:07:01.981+00	t
12043	24.6	2026-02-04 04:07:17.042+00	t
12048	24.125	2026-02-04 04:07:32.204+00	t
12052	24.125	2026-02-04 04:07:44.229+00	t
12057	24.625	2026-02-04 04:07:59.29+00	t
12062	24.625	2026-02-04 04:08:14.378+00	t
12067	24.625	2026-02-04 04:08:29.413+00	t
12071	24.125	2026-02-04 04:08:41.462+00	t
12076	24.625	2026-02-04 04:08:56.57+00	t
12081	24.625	2026-02-04 04:09:11.75+00	t
12086	24.625	2026-02-04 04:09:26.884+00	t
12090	24.625	2026-02-04 04:09:38.908+00	t
12095	24.125	2026-02-04 04:09:54.09+00	t
12100	24.125	2026-02-04 04:10:09.272+00	t
12105	24.625	2026-02-04 04:10:24.451+00	t
12109	24.125	2026-02-04 04:10:36.595+00	t
12114	24.625	2026-02-04 04:10:51.775+00	t
12119	24.125	2026-02-04 04:11:06.955+00	t
12124	24.625	2026-02-04 04:11:22.134+00	t
12133	24.125	2026-02-04 04:11:49.459+00	t
12138	24.125	2026-02-04 04:12:04.638+00	t
12143	24.625	2026-02-04 04:12:19.818+00	t
12148	24.625	2026-02-04 04:12:34.948+00	t
12152	24.625	2026-02-04 04:12:46.995+00	t
12157	24.625	2026-02-04 04:13:02.126+00	t
12162	24.625	2026-02-04 04:13:17.306+00	t
12167	24.625	2026-02-04 04:13:32.486+00	t
12171	24.625	2026-02-04 04:13:44.63+00	t
12176	24.375	2026-02-04 04:13:59.762+00	t
12181	24.625	2026-02-04 04:14:14.893+00	t
12186	24.625	2026-02-04 04:14:30.029+00	t
12190	24.625	2026-02-04 04:14:42.122+00	t
12195	24.625	2026-02-04 04:14:57.305+00	t
12200	24.125	2026-02-04 04:15:12.435+00	t
12205	24.125	2026-02-04 04:15:27.567+00	t
12209	24.125	2026-02-04 04:15:39.711+00	t
12214	24.625	2026-02-04 04:15:54.89+00	t
12219	24.875	2026-02-04 04:16:10.07+00	t
12224	24.125	2026-02-04 04:16:25.201+00	t
12233	24.625	2026-02-04 04:16:52.428+00	t
12238	24.625	2026-02-04 04:17:07.607+00	t
12243	24.625	2026-02-04 04:17:22.787+00	t
12252	24.625	2026-02-04 04:17:49.965+00	t
12257	24.625	2026-02-04 04:18:05.096+00	t
12262	24.625	2026-02-04 04:18:20.276+00	t
12267	24.625	2026-02-04 04:18:35.408+00	t
12271	24.875	2026-02-04 04:18:47.503+00	t
12276	24.625	2026-02-04 04:19:02.635+00	t
12281	24.625	2026-02-04 04:19:17.767+00	t
12286	24.875	2026-02-04 04:19:32.946+00	t
12290	24.375	2026-02-04 04:19:45.093+00	t
12295	24.375	2026-02-04 04:20:00.176+00	t
12300	24.6	2026-02-04 04:20:15.309+00	t
12305	24.375	2026-02-04 04:20:30.399+00	t
12309	24.375	2026-02-04 04:20:42.493+00	t
12314	24.625	2026-02-04 04:20:57.676+00	t
12319	24.125	2026-02-04 04:21:12.856+00	t
12324	24.6	2026-02-04 04:21:27.989+00	t
12328	24.6	2026-02-04 04:21:40.04+00	t
12333	24.6	2026-02-04 04:21:55.129+00	t
12338	24.6	2026-02-04 04:22:10.261+00	t
12343	24.6	2026-02-04 04:22:25.442+00	t
12352	24.35	2026-02-04 04:22:52.718+00	t
12357	24.6	2026-02-04 04:23:07.898+00	t
12362	24.35	2026-02-04 04:23:23.079+00	t
12367	24.6	2026-02-04 04:23:38.165+00	t
12371	24.1	2026-02-04 04:23:50.31+00	t
12376	24.6	2026-02-04 04:24:05.49+00	t
12381	24.1	2026-02-04 04:24:20.671+00	t
12386	24.1	2026-02-04 04:24:35.853+00	t
12390	24.1	2026-02-04 04:24:47.999+00	t
12395	24.6	2026-02-04 04:25:03.131+00	t
12400	24.625	2026-02-04 04:25:18.31+00	t
12405	24.6	2026-02-04 04:25:33.441+00	t
12409	24.1	2026-02-04 04:25:45.538+00	t
12414	24.625	2026-02-04 04:26:00.67+00	t
12419	24.35	2026-02-04 04:26:15.802+00	t
12424	24.85	2026-02-04 04:26:30.981+00	t
12428	24.125	2026-02-04 04:26:43.129+00	t
12433	24.625	2026-02-04 04:26:58.31+00	t
12438	24.375	2026-02-04 04:27:13.49+00	t
12443	24.875	2026-02-04 04:27:28.621+00	t
12452	24.625	2026-02-04 04:27:55.946+00	t
12457	24.125	2026-02-04 04:28:11.077+00	t
12462	24.625	2026-02-04 04:28:26.208+00	t
12467	24.125	2026-02-04 04:28:41.339+00	t
12471	24.625	2026-02-04 04:28:53.483+00	t
12476	24.625	2026-02-04 04:29:08.616+00	t
12481	24.625	2026-02-04 04:29:23.797+00	t
12486	24.875	2026-02-04 04:29:38.979+00	t
12490	24.625	2026-02-04 04:29:51.024+00	t
12495	24.625	2026-02-04 04:30:06.106+00	t
12500	24.6	2026-02-04 04:30:21.286+00	t
12505	24.125	2026-02-04 04:30:36.466+00	t
12509	24.6	2026-02-04 04:30:48.61+00	t
12514	24.625	2026-02-04 04:31:03.746+00	t
12519	24.125	2026-02-04 04:31:18.88+00	t
12524	24.625	2026-02-04 04:31:34.015+00	t
12528	24.625	2026-02-04 04:31:46.158+00	t
12533	24.375	2026-02-04 04:32:01.292+00	t
12538	24.875	2026-02-04 04:32:16.472+00	t
12543	24.625	2026-02-04 04:32:31.608+00	t
12547	24.625	2026-02-04 04:32:43.701+00	t
12552	24.125	2026-02-04 04:32:58.832+00	t
12557	24.625	2026-02-04 04:33:13.963+00	t
12562	24.375	2026-02-04 04:33:29.05+00	t
12571	24.625	2026-02-04 04:33:56.281+00	t
12576	24.625	2026-02-04 04:34:11.46+00	t
12581	24.625	2026-02-04 04:34:26.592+00	t
12586	24.625	2026-02-04 04:34:41.68+00	t
12590	24.875	2026-02-04 04:34:53.728+00	t
12595	24.625	2026-02-04 04:35:08.862+00	t
12600	24.375	2026-02-04 04:35:23.949+00	t
12605	24.875	2026-02-04 04:35:39.131+00	t
12609	24.875	2026-02-04 04:35:51.276+00	t
12614	24.875	2026-02-04 04:36:06.409+00	t
12619	24.375	2026-02-04 04:36:21.492+00	t
12624	24.375	2026-02-04 04:36:36.675+00	t
12726	24.625	2026-02-04 04:41:45.945+00	t
12731	24.875	2026-02-04 04:42:01.034+00	t
12736	24.875	2026-02-04 04:42:16.073+00	t
12741	24.875	2026-02-04 04:42:31.161+00	t
12750	24.875	2026-02-04 04:42:58.299+00	t
12755	24.875	2026-02-04 04:43:13.481+00	t
13135	24.9	2026-02-04 05:02:24.28+00	t
13140	24.9	2026-02-04 05:02:39.364+00	t
13144	24.9	2026-02-04 05:02:51.46+00	t
13149	24.9	2026-02-04 05:03:06.589+00	t
13154	24.9	2026-02-04 05:03:21.768+00	t
13159	24.9	2026-02-04 05:03:36.9+00	t
13168	24.9	2026-02-04 05:04:04.124+00	t
13173	24.9	2026-02-04 05:04:19.304+00	t
13178	24.9	2026-02-04 05:04:34.436+00	t
13183	24.9	2026-02-04 05:04:49.569+00	t
13187	24.9	2026-02-04 05:05:01.613+00	t
13192	24.9	2026-02-04 05:05:16.793+00	t
13197	24.9	2026-02-04 05:05:31.923+00	t
13202	24.9	2026-02-04 05:05:47.054+00	t
13206	24.4	2026-02-04 05:05:59.199+00	t
13211	24.9	2026-02-04 05:06:14.329+00	t
13216	24.925	2026-02-04 05:06:29.417+00	t
13221	24.9	2026-02-04 05:06:44.547+00	t
13225	24.4	2026-02-04 05:06:56.642+00	t
13230	24.9	2026-02-04 05:07:11.722+00	t
13235	24.425	2026-02-04 05:07:26.904+00	t
13240	24.925	2026-02-04 05:07:42.039+00	t
13244	24.9	2026-02-04 05:07:54.134+00	t
13249	24.4	2026-02-04 05:08:09.264+00	t
13254	24.925	2026-02-04 05:08:24.396+00	t
13259	24.925	2026-02-04 05:08:39.528+00	t
13268	24.925	2026-02-04 05:09:06.853+00	t
13273	24.925	2026-02-04 05:09:22.035+00	t
13278	24.925	2026-02-04 05:09:37.216+00	t
13283	24.925	2026-02-04 05:09:52.395+00	t
13287	24.925	2026-02-04 05:10:04.54+00	t
13292	24.925	2026-02-04 05:10:19.719+00	t
13297	24.925	2026-02-04 05:10:34.901+00	t
13302	24.925	2026-02-04 05:10:50.081+00	t
13306	24.9	2026-02-04 05:11:02.223+00	t
13311	24.925	2026-02-04 05:11:17.307+00	t
13316	24.925	2026-02-04 05:11:32.49+00	t
13321	24.925	2026-02-04 05:11:47.671+00	t
13325	24.925	2026-02-04 05:11:59.815+00	t
13330	24.925	2026-02-04 05:12:14.997+00	t
13335	24.925	2026-02-04 05:12:30.178+00	t
13340	24.925	2026-02-04 05:12:45.265+00	t
13344	24.925	2026-02-04 05:12:57.41+00	t
13349	24.925	2026-02-04 05:13:12.592+00	t
13354	24.925	2026-02-04 05:13:27.772+00	t
13359	24.925	2026-02-04 05:13:42.957+00	t
13363	24.925	2026-02-04 05:13:55.1+00	t
13368	24.425	2026-02-04 05:14:10.28+00	t
13373	24.425	2026-02-04 05:14:25.369+00	t
13378	24.925	2026-02-04 05:14:40.409+00	t
13387	24.925	2026-02-04 05:15:07.549+00	t
13392	24.925	2026-02-04 05:15:22.729+00	t
13397	24.925	2026-02-04 05:15:37.864+00	t
13402	24.925	2026-02-04 05:15:52.997+00	t
13406	24.925	2026-02-04 05:16:05.141+00	t
13411	24.425	2026-02-04 05:16:20.278+00	t
13416	24.925	2026-02-04 05:16:35.318+00	t
13421	24.925	2026-02-04 05:16:50.406+00	t
13425	24.925	2026-02-04 05:17:02.549+00	t
13430	24.925	2026-02-04 05:17:17.73+00	t
13435	24.925	2026-02-04 05:17:32.911+00	t
13440	24.925	2026-02-04 05:17:48.092+00	t
13444	24.925	2026-02-04 05:18:00.237+00	t
13449	24.925	2026-02-04 05:18:15.418+00	t
13454	24.925	2026-02-04 05:18:30.598+00	t
13459	24.925	2026-02-04 05:18:45.779+00	t
13463	24.425	2026-02-04 05:18:57.923+00	t
13468	24.925	2026-02-04 05:19:13.106+00	t
13473	24.925	2026-02-04 05:19:28.146+00	t
13478	24.925	2026-02-04 05:19:43.234+00	t
13482	24.925	2026-02-04 05:19:55.285+00	t
13487	24.925	2026-02-04 05:20:10.372+00	t
13492	24.9	2026-02-04 05:20:25.552+00	t
13497	24.925	2026-02-04 05:20:40.683+00	t
13506	24.9	2026-02-04 05:21:07.956+00	t
13507	24.9	2026-02-04 05:21:10.991+00	t
13509	24.9	2026-02-04 05:21:17.016+00	t
13516	24.9	2026-02-04 05:21:38.218+00	t
13518	24.9	2026-02-04 05:21:44.289+00	t
13524	24.9	2026-02-04 05:22:02.456+00	t
13529	24.4	2026-02-04 05:22:17.587+00	t
13534	24.9	2026-02-04 05:22:32.716+00	t
13539	24.9	2026-02-04 05:22:47.849+00	t
13546	24.9	2026-02-04 05:23:09.052+00	t
13548	24.9	2026-02-04 05:23:15.075+00	t
13556	24.9	2026-02-04 05:23:39.313+00	t
13558	24.9	2026-02-04 05:23:45.384+00	t
13563	24.9	2026-02-04 05:24:00.515+00	t
13565	24.9	2026-02-04 05:24:06.587+00	t
13570	24.9	2026-02-04 05:24:21.718+00	t
13573	24.9	2026-02-04 05:24:30.776+00	t
13575	24.9	2026-02-04 05:24:36.849+00	t
13580	24.9	2026-02-04 05:24:51.981+00	t
13582	24.9	2026-02-04 05:24:58.003+00	t
13584	24.9	2026-02-04 05:25:04.076+00	t
13590	24.4	2026-02-04 05:25:22.243+00	t
13593	24.875	2026-02-04 05:25:31.354+00	t
13595	24.9	2026-02-04 05:25:37.373+00	t
13600	24.9	2026-02-04 05:25:52.455+00	t
13604	24.9	2026-02-04 05:26:05.058+00	t
13612	24.9	2026-02-04 05:26:28.789+00	t
13614	24.9	2026-02-04 05:26:34.86+00	t
13621	24.9	2026-02-04 05:26:56.062+00	t
13629	24.9	2026-02-04 05:27:20.302+00	t
13631	24.9	2026-02-04 05:27:26.326+00	t
13639	24.9	2026-02-04 05:27:50.564+00	t
13649	24.9	2026-02-04 05:28:20.781+00	t
13651	24.375	2026-02-04 05:28:26.853+00	t
13659	24.9	2026-02-04 05:28:51.092+00	t
13672	24.9	2026-02-04 05:29:30.461+00	t
13674	24.9	2026-02-04 05:29:36.483+00	t
13681	24.4	2026-02-04 05:29:57.687+00	t
13688	24.9	2026-02-04 05:30:18.89+00	t
13699	24.9	2026-02-04 05:30:52.138+00	t
13709	24.9	2026-02-04 05:31:22.449+00	t
13711	24.9	2026-02-04 05:31:28.52+00	t
13713	24.9	2026-02-04 05:31:34.544+00	t
13721	24.9	2026-02-04 05:31:58.782+00	t
13723	24.9	2026-02-04 05:32:04.854+00	t
13732	24.9	2026-02-04 05:32:32.078+00	t
13734	24.9	2026-02-04 05:32:38.152+00	t
13736	24.9	2026-02-04 05:32:44.223+00	t
13742	24.9	2026-02-04 05:33:02.342+00	t
13744	24.9	2026-02-04 05:33:08.365+00	t
13746	24.9	2026-02-04 05:33:14.438+00	t
13752	24.4	2026-02-04 05:33:32.604+00	t
13754	24.9	2026-02-04 05:33:38.675+00	t
13756	24.9	2026-02-04 05:33:44.746+00	t
13761	24.9	2026-02-04 05:33:59.877+00	t
13763	24.9	2026-02-04 05:34:05.949+00	t
13771	24.9	2026-02-04 05:34:30.14+00	t
13773	24.9	2026-02-04 05:34:36.211+00	t
13780	24.9	2026-02-04 05:34:57.414+00	t
13788	24.9	2026-02-04 05:35:21.605+00	t
13790	24.9	2026-02-04 05:35:27.629+00	t
13797	24.9	2026-02-04 05:35:48.83+00	t
13136	24.9	2026-02-04 05:02:27.267+00	t
13141	24.9	2026-02-04 05:02:42.4+00	t
13145	24.9	2026-02-04 05:02:54.496+00	t
13150	24.9	2026-02-04 05:03:09.626+00	t
13155	24.9	2026-02-04 05:03:24.755+00	t
13160	24.9	2026-02-04 05:03:39.935+00	t
13164	24.9	2026-02-04 05:03:52.031+00	t
13169	24.9	2026-02-04 05:04:07.162+00	t
13174	24.9	2026-02-04 05:04:22.34+00	t
13179	24.9	2026-02-04 05:04:37.471+00	t
13188	24.9	2026-02-04 05:05:04.651+00	t
13193	24.9	2026-02-04 05:05:19.829+00	t
13198	24.9	2026-02-04 05:05:34.959+00	t
13203	24.4	2026-02-04 05:05:50.09+00	t
13207	24.9	2026-02-04 05:06:02.186+00	t
13212	24.925	2026-02-04 05:06:17.365+00	t
13217	24.9	2026-02-04 05:06:32.452+00	t
13222	24.9	2026-02-04 05:06:47.582+00	t
13226	24.9	2026-02-04 05:06:59.628+00	t
13231	24.925	2026-02-04 05:07:14.76+00	t
13236	24.925	2026-02-04 05:07:29.942+00	t
13241	24.925	2026-02-04 05:07:45.075+00	t
13245	24.925	2026-02-04 05:07:57.17+00	t
13250	24.9	2026-02-04 05:08:12.301+00	t
13255	24.925	2026-02-04 05:08:27.384+00	t
13260	24.675	2026-02-04 05:08:42.565+00	t
13264	24.925	2026-02-04 05:08:54.709+00	t
13269	24.925	2026-02-04 05:09:09.889+00	t
13274	24.925	2026-02-04 05:09:25.071+00	t
13279	24.925	2026-02-04 05:09:40.252+00	t
13288	24.925	2026-02-04 05:10:07.575+00	t
13293	24.925	2026-02-04 05:10:22.756+00	t
13298	24.925	2026-02-04 05:10:37.936+00	t
13303	24.4	2026-02-04 05:10:53.117+00	t
13307	24.4	2026-02-04 05:11:05.259+00	t
13312	24.925	2026-02-04 05:11:20.343+00	t
13317	24.925	2026-02-04 05:11:35.527+00	t
13322	24.925	2026-02-04 05:11:50.707+00	t
13326	24.925	2026-02-04 05:12:02.85+00	t
13331	24.925	2026-02-04 05:12:18.033+00	t
13336	24.425	2026-02-04 05:12:33.213+00	t
13341	24.925	2026-02-04 05:12:48.301+00	t
13345	24.425	2026-02-04 05:13:00.447+00	t
13350	24.925	2026-02-04 05:13:15.627+00	t
13355	24.925	2026-02-04 05:13:30.808+00	t
13360	24.925	2026-02-04 05:13:45.992+00	t
13364	24.925	2026-02-04 05:13:58.137+00	t
13369	24.925	2026-02-04 05:14:13.318+00	t
13374	24.925	2026-02-04 05:14:28.358+00	t
13379	24.925	2026-02-04 05:14:43.447+00	t
13383	24.925	2026-02-04 05:14:55.499+00	t
13388	24.925	2026-02-04 05:15:10.585+00	t
13393	24.925	2026-02-04 05:15:25.765+00	t
13398	24.925	2026-02-04 05:15:40.901+00	t
13407	24.925	2026-02-04 05:16:08.177+00	t
13412	24.925	2026-02-04 05:16:23.266+00	t
13417	24.925	2026-02-04 05:16:38.355+00	t
13422	24.925	2026-02-04 05:16:53.441+00	t
13426	24.925	2026-02-04 05:17:05.586+00	t
13431	24.925	2026-02-04 05:17:20.766+00	t
13436	24.925	2026-02-04 05:17:35.948+00	t
13441	24.925	2026-02-04 05:17:51.128+00	t
13445	24.925	2026-02-04 05:18:03.273+00	t
13450	24.925	2026-02-04 05:18:18.454+00	t
13455	24.925	2026-02-04 05:18:33.634+00	t
13460	24.925	2026-02-04 05:18:48.815+00	t
13464	24.925	2026-02-04 05:19:00.959+00	t
13469	24.925	2026-02-04 05:19:16.097+00	t
13474	24.925	2026-02-04 05:19:31.184+00	t
13479	24.925	2026-02-04 05:19:46.223+00	t
13483	24.925	2026-02-04 05:19:58.274+00	t
13488	24.925	2026-02-04 05:20:13.407+00	t
13493	24.9	2026-02-04 05:20:28.587+00	t
13498	24.9	2026-02-04 05:20:43.719+00	t
13502	24.9	2026-02-04 05:20:55.812+00	t
13517	24.9	2026-02-04 05:21:41.254+00	t
13520	24.9	2026-02-04 05:21:50.36+00	t
13533	24.9	2026-02-04 05:22:29.73+00	t
13535	24.9	2026-02-04 05:22:35.755+00	t
13542	24.9	2026-02-04 05:22:56.909+00	t
13547	24.4	2026-02-04 05:23:12.038+00	t
13550	24.9	2026-02-04 05:23:21.146+00	t
13552	24.9	2026-02-04 05:23:27.218+00	t
13557	24.9	2026-02-04 05:23:42.349+00	t
13560	24.9	2026-02-04 05:23:51.407+00	t
13567	24.9	2026-02-04 05:24:12.611+00	t
13572	24.9	2026-02-04 05:24:27.789+00	t
13577	24.9	2026-02-04 05:24:42.92+00	t
13589	24.9	2026-02-04 05:25:19.207+00	t
13591	24.9	2026-02-04 05:25:25.278+00	t
13597	24.875	2026-02-04 05:25:43.395+00	t
13601	24.9	2026-02-04 05:25:55.491+00	t
13603	24.9	2026-02-04 05:26:03.992+00	t
13610	24.9	2026-02-04 05:26:22.718+00	t
13613	24.9	2026-02-04 05:26:31.824+00	t
13615	24.9	2026-02-04 05:26:37.896+00	t
13617	24.9	2026-02-04 05:26:43.92+00	t
13626	24.375	2026-02-04 05:27:11.193+00	t
13628	24.9	2026-02-04 05:27:17.266+00	t
13636	24.9	2026-02-04 05:27:41.457+00	t
13638	24.9	2026-02-04 05:27:47.528+00	t
13643	24.875	2026-02-04 05:28:02.661+00	t
13645	24.4	2026-02-04 05:28:08.686+00	t
13647	24.9	2026-02-04 05:28:14.757+00	t
13653	24.4	2026-02-04 05:28:32.925+00	t
13656	24.9	2026-02-04 05:28:41.985+00	t
13658	24.9	2026-02-04 05:28:48.056+00	t
13660	24.9	2026-02-04 05:28:54.078+00	t
13663	24.9	2026-02-04 05:29:03.187+00	t
13666	24.9	2026-02-04 05:29:12.294+00	t
13668	24.9	2026-02-04 05:29:18.318+00	t
13670	24.9	2026-02-04 05:29:24.389+00	t
13685	24.9	2026-02-04 05:30:09.83+00	t
13695	24.9	2026-02-04 05:30:40.094+00	t
13697	24.9	2026-02-04 05:30:46.116+00	t
13702	24.9	2026-02-04 05:31:01.247+00	t
13704	24.9	2026-02-04 05:31:07.319+00	t
13712	24.9	2026-02-04 05:31:31.507+00	t
13714	24.9	2026-02-04 05:31:37.58+00	t
13725	24.9	2026-02-04 05:32:10.876+00	t
13727	24.9	2026-02-04 05:32:16.949+00	t
13739	24.9	2026-02-04 05:32:53.284+00	t
13748	24.9	2026-02-04 05:33:20.509+00	t
13750	24.9	2026-02-04 05:33:26.58+00	t
13758	24.9	2026-02-04 05:33:50.77+00	t
13772	24.9	2026-02-04 05:34:33.175+00	t
13774	24.4	2026-02-04 05:34:39.247+00	t
13776	24.9	2026-02-04 05:34:45.318+00	t
13779	24.9	2026-02-04 05:34:54.378+00	t
13782	24.9	2026-02-04 05:35:03.485+00	t
13784	24.9	2026-02-04 05:35:09.51+00	t
13786	24.9	2026-02-04 05:35:15.532+00	t
13799	24.9	2026-02-04 05:35:54.901+00	t
13805	24.9	2026-02-04 05:36:13.068+00	t
13807	24.9	2026-02-04 05:36:19.139+00	t
13809	24.9	2026-02-04 05:36:25.162+00	t
13137	24.9	2026-02-04 05:02:30.306+00	t
13142	24.9	2026-02-04 05:02:45.387+00	t
13146	24.9	2026-02-04 05:02:57.531+00	t
13151	24.9	2026-02-04 05:03:12.662+00	t
13156	24.9	2026-02-04 05:03:27.793+00	t
13161	24.9	2026-02-04 05:03:42.971+00	t
13165	24.9	2026-02-04 05:03:55.066+00	t
13170	24.9	2026-02-04 05:04:10.197+00	t
13175	24.9	2026-02-04 05:04:25.327+00	t
13180	24.9	2026-02-04 05:04:40.507+00	t
13184	24.9	2026-02-04 05:04:52.554+00	t
13189	24.9	2026-02-04 05:05:07.686+00	t
13194	24.9	2026-02-04 05:05:22.815+00	t
13199	24.9	2026-02-04 05:05:37.995+00	t
13208	24.9	2026-02-04 05:06:05.222+00	t
13213	24.925	2026-02-04 05:06:20.354+00	t
13218	24.4	2026-02-04 05:06:35.488+00	t
13223	24.4	2026-02-04 05:06:50.618+00	t
13227	24.9	2026-02-04 05:07:02.664+00	t
13232	24.925	2026-02-04 05:07:17.796+00	t
13237	24.925	2026-02-04 05:07:32.931+00	t
13242	24.9	2026-02-04 05:07:48.112+00	t
13246	24.925	2026-02-04 05:08:00.206+00	t
13251	24.9	2026-02-04 05:08:15.336+00	t
13256	24.925	2026-02-04 05:08:30.42+00	t
13261	24.925	2026-02-04 05:08:45.601+00	t
13265	24.925	2026-02-04 05:08:57.745+00	t
13270	24.925	2026-02-04 05:09:12.924+00	t
13275	24.925	2026-02-04 05:09:28.107+00	t
13280	24.925	2026-02-04 05:09:43.287+00	t
13284	24.925	2026-02-04 05:09:55.432+00	t
13289	24.925	2026-02-04 05:10:11.132+00	t
13294	24.925	2026-02-04 05:10:25.791+00	t
13299	24.925	2026-02-04 05:10:40.972+00	t
13308	24.925	2026-02-04 05:11:08.246+00	t
13313	24.925	2026-02-04 05:11:23.379+00	t
13318	24.925	2026-02-04 05:11:38.562+00	t
13323	24.925	2026-02-04 05:11:53.743+00	t
13327	24.425	2026-02-04 05:12:05.887+00	t
13332	24.925	2026-02-04 05:12:21.068+00	t
13337	24.925	2026-02-04 05:12:36.692+00	t
13342	24.925	2026-02-04 05:12:51.337+00	t
13346	24.425	2026-02-04 05:13:03.484+00	t
13351	24.925	2026-02-04 05:13:18.664+00	t
13356	24.925	2026-02-04 05:13:33.843+00	t
13361	24.925	2026-02-04 05:13:49.028+00	t
13365	24.925	2026-02-04 05:14:01.172+00	t
13370	24.925	2026-02-04 05:14:16.307+00	t
13375	24.925	2026-02-04 05:14:31.396+00	t
13380	24.925	2026-02-04 05:14:46.436+00	t
13384	24.925	2026-02-04 05:14:58.487+00	t
13389	24.925	2026-02-04 05:15:13.62+00	t
13394	24.925	2026-02-04 05:15:28.801+00	t
13399	24.925	2026-02-04 05:15:43.889+00	t
13403	24.925	2026-02-04 05:15:56.033+00	t
13408	24.425	2026-02-04 05:16:11.214+00	t
13413	24.425	2026-02-04 05:16:26.304+00	t
13418	24.925	2026-02-04 05:16:41.344+00	t
13427	24.925	2026-02-04 05:17:08.622+00	t
13432	24.925	2026-02-04 05:17:23.803+00	t
13437	24.925	2026-02-04 05:17:38.984+00	t
13442	24.925	2026-02-04 05:17:54.164+00	t
13446	24.925	2026-02-04 05:18:06.309+00	t
13451	24.925	2026-02-04 05:18:21.49+00	t
13456	24.925	2026-02-04 05:18:36.671+00	t
13461	24.925	2026-02-04 05:18:51.85+00	t
13465	24.925	2026-02-04 05:19:03.995+00	t
13470	24.925	2026-02-04 05:19:19.131+00	t
13475	24.925	2026-02-04 05:19:34.171+00	t
13480	24.925	2026-02-04 05:19:49.26+00	t
13484	24.925	2026-02-04 05:20:01.312+00	t
13489	24.925	2026-02-04 05:20:16.444+00	t
13494	24.9	2026-02-04 05:20:31.623+00	t
13499	24.9	2026-02-04 05:20:46.755+00	t
13503	24.9	2026-02-04 05:20:58.849+00	t
13511	24.9	2026-02-04 05:21:23.087+00	t
13513	24.4	2026-02-04 05:21:29.158+00	t
13515	24.9	2026-02-04 05:21:35.18+00	t
13522	24.9	2026-02-04 05:21:56.385+00	t
13527	24.9	2026-02-04 05:22:11.563+00	t
13530	24.4	2026-02-04 05:22:20.623+00	t
13532	24.4	2026-02-04 05:22:26.694+00	t
13537	24.9	2026-02-04 05:22:41.777+00	t
13540	24.9	2026-02-04 05:22:50.836+00	t
13554	24.9	2026-02-04 05:23:33.242+00	t
13559	24.9	2026-02-04 05:23:48.42+00	t
13561	24.9	2026-02-04 05:23:54.444+00	t
13564	24.9	2026-02-04 05:24:03.551+00	t
13569	24.9	2026-02-04 05:24:18.682+00	t
13571	24.4	2026-02-04 05:24:24.754+00	t
13586	24.9	2026-02-04 05:25:10.1+00	t
13588	24.9	2026-02-04 05:25:16.171+00	t
13596	24.9	2026-02-04 05:25:40.408+00	t
13598	24.9	2026-02-04 05:25:46.433+00	t
13605	24.9	2026-02-04 05:26:07.586+00	t
13607	24.9	2026-02-04 05:26:13.658+00	t
13620	24.9	2026-02-04 05:26:53.027+00	t
13622	24.9	2026-02-04 05:26:59.098+00	t
13624	24.9	2026-02-04 05:27:05.121+00	t
13630	24.9	2026-02-04 05:27:23.288+00	t
13633	24.9	2026-02-04 05:27:32.398+00	t
13635	24.9	2026-02-04 05:27:38.419+00	t
13637	24.9	2026-02-04 05:27:44.492+00	t
13646	24.9	2026-02-04 05:28:11.721+00	t
13648	24.9	2026-02-04 05:28:17.743+00	t
13665	24.9	2026-02-04 05:29:09.258+00	t
13667	24.9	2026-02-04 05:29:15.28+00	t
13675	24.9	2026-02-04 05:29:39.52+00	t
13677	24.9	2026-02-04 05:29:45.592+00	t
13682	24.9	2026-02-04 05:30:00.723+00	t
13684	24.4	2026-02-04 05:30:06.794+00	t
13689	24.9	2026-02-04 05:30:21.925+00	t
13690	24.9	2026-02-04 05:30:24.961+00	t
13696	24.9	2026-02-04 05:30:43.08+00	t
13698	24.9	2026-02-04 05:30:49.152+00	t
13700	24.9	2026-02-04 05:30:55.176+00	t
13706	24.9	2026-02-04 05:31:13.341+00	t
13708	24.9	2026-02-04 05:31:19.413+00	t
13710	24.9	2026-02-04 05:31:25.484+00	t
13716	24.9	2026-02-04 05:31:43.651+00	t
13718	24.9	2026-02-04 05:31:49.722+00	t
13720	24.9	2026-02-04 05:31:55.747+00	t
13729	24.4	2026-02-04 05:32:23.02+00	t
13731	24.4	2026-02-04 05:32:29.092+00	t
13733	24.4	2026-02-04 05:32:35.116+00	t
13741	24.9	2026-02-04 05:32:59.306+00	t
13743	24.9	2026-02-04 05:33:05.378+00	t
13759	24.9	2026-02-04 05:33:53.806+00	t
13760	24.9	2026-02-04 05:33:56.842+00	t
13768	24.9	2026-02-04 05:34:21.08+00	t
13770	24.9	2026-02-04 05:34:27.102+00	t
13778	24.9	2026-02-04 05:34:51.342+00	t
13785	24.9	2026-02-04 05:35:12.546+00	t
13787	24.9	2026-02-04 05:35:18.569+00	t
13789	24.9	2026-02-04 05:35:24.591+00	t
13795	24.9	2026-02-04 05:35:42.807+00	t
13138	24.9	2026-02-04 05:02:33.342+00	t
13143	24.9	2026-02-04 05:02:48.424+00	t
13147	24.9	2026-02-04 05:03:00.567+00	t
13152	24.9	2026-02-04 05:03:15.697+00	t
13157	24.9	2026-02-04 05:03:30.828+00	t
13162	24.9	2026-02-04 05:03:45.957+00	t
13166	24.9	2026-02-04 05:03:58.102+00	t
13171	24.9	2026-02-04 05:04:13.233+00	t
13176	24.4	2026-02-04 05:04:28.364+00	t
13181	24.9	2026-02-04 05:04:43.493+00	t
13185	24.4	2026-02-04 05:04:55.591+00	t
13190	24.4	2026-02-04 05:05:10.722+00	t
13195	24.9	2026-02-04 05:05:25.852+00	t
13200	24.4	2026-02-04 05:05:40.981+00	t
13204	24.925	2026-02-04 05:05:53.126+00	t
13209	24.9	2026-02-04 05:06:08.258+00	t
13214	24.925	2026-02-04 05:06:23.391+00	t
13219	24.9	2026-02-04 05:06:38.475+00	t
13228	24.9	2026-02-04 05:07:05.7+00	t
13233	24.925	2026-02-04 05:07:20.832+00	t
13238	24.925	2026-02-04 05:07:35.967+00	t
13243	24.9	2026-02-04 05:07:51.148+00	t
13247	24.9	2026-02-04 05:08:03.242+00	t
13252	24.9	2026-02-04 05:08:18.372+00	t
13257	24.925	2026-02-04 05:08:33.456+00	t
13262	24.925	2026-02-04 05:08:48.637+00	t
13266	24.925	2026-02-04 05:09:00.782+00	t
13271	24.925	2026-02-04 05:09:15.961+00	t
13276	24.925	2026-02-04 05:09:31.143+00	t
13281	24.925	2026-02-04 05:09:46.323+00	t
13285	24.925	2026-02-04 05:09:58.467+00	t
13290	24.925	2026-02-04 05:10:13.648+00	t
13295	24.925	2026-02-04 05:10:28.827+00	t
13300	24.925	2026-02-04 05:10:44.007+00	t
13304	24.4	2026-02-04 05:10:56.152+00	t
13309	24.425	2026-02-04 05:11:11.283+00	t
13314	24.425	2026-02-04 05:11:26.416+00	t
13319	24.925	2026-02-04 05:11:41.598+00	t
13328	24.425	2026-02-04 05:12:08.924+00	t
13333	24.925	2026-02-04 05:12:24.106+00	t
13338	24.925	2026-02-04 05:12:39.239+00	t
13347	24.9	2026-02-04 05:13:06.52+00	t
13352	24.925	2026-02-04 05:13:21.7+00	t
13357	24.425	2026-02-04 05:13:36.881+00	t
13362	24.925	2026-02-04 05:13:52.064+00	t
13366	24.925	2026-02-04 05:14:04.208+00	t
13371	24.925	2026-02-04 05:14:19.344+00	t
13376	24.925	2026-02-04 05:14:34.383+00	t
13381	24.925	2026-02-04 05:14:49.473+00	t
13385	24.925	2026-02-04 05:15:01.524+00	t
13390	24.925	2026-02-04 05:15:16.656+00	t
13395	24.425	2026-02-04 05:15:31.837+00	t
13400	24.925	2026-02-04 05:15:46.925+00	t
13404	24.925	2026-02-04 05:15:59.069+00	t
13409	24.925	2026-02-04 05:16:14.252+00	t
13414	24.925	2026-02-04 05:16:29.293+00	t
13419	24.925	2026-02-04 05:16:44.38+00	t
13423	24.925	2026-02-04 05:16:56.477+00	t
13428	24.925	2026-02-04 05:17:11.657+00	t
13433	24.925	2026-02-04 05:17:26.84+00	t
13438	24.925	2026-02-04 05:17:42.021+00	t
13447	24.925	2026-02-04 05:18:09.344+00	t
13452	24.925	2026-02-04 05:18:24.526+00	t
13457	24.925	2026-02-04 05:18:39.707+00	t
13466	24.925	2026-02-04 05:19:07.031+00	t
13471	24.925	2026-02-04 05:19:22.12+00	t
13476	24.925	2026-02-04 05:19:37.209+00	t
13481	24.925	2026-02-04 05:19:52.249+00	t
13485	24.925	2026-02-04 05:20:04.299+00	t
13490	24.925	2026-02-04 05:20:19.481+00	t
13495	24.9	2026-02-04 05:20:34.61+00	t
13500	24.9	2026-02-04 05:20:49.79+00	t
13504	24.9	2026-02-04 05:21:01.885+00	t
13510	24.9	2026-02-04 05:21:20.051+00	t
13512	24.9	2026-02-04 05:21:26.123+00	t
13521	24.9	2026-02-04 05:21:53.347+00	t
13523	24.9	2026-02-04 05:21:59.421+00	t
13525	24.9	2026-02-04 05:22:05.491+00	t
13531	24.4	2026-02-04 05:22:23.658+00	t
13536	24.9	2026-02-04 05:22:38.792+00	t
13538	24.4	2026-02-04 05:22:44.814+00	t
13544	24.9	2026-02-04 05:23:02.98+00	t
13549	24.9	2026-02-04 05:23:18.111+00	t
13551	24.9	2026-02-04 05:23:24.182+00	t
13566	24.9	2026-02-04 05:24:09.573+00	t
13568	24.9	2026-02-04 05:24:15.647+00	t
13574	24.9	2026-02-04 05:24:33.813+00	t
13579	24.9	2026-02-04 05:24:48.942+00	t
13581	24.9	2026-02-04 05:24:55.018+00	t
13587	24.9	2026-02-04 05:25:13.136+00	t
13592	24.9	2026-02-04 05:25:28.265+00	t
13594	24.875	2026-02-04 05:25:34.337+00	t
13606	24.9	2026-02-04 05:26:11.056+00	t
13608	24.9	2026-02-04 05:26:16.693+00	t
13616	24.4	2026-02-04 05:26:40.882+00	t
13618	24.65	2026-02-04 05:26:48.684+00	t
13623	24.9	2026-02-04 05:27:02.085+00	t
13625	24.9	2026-02-04 05:27:08.157+00	t
13627	24.375	2026-02-04 05:27:14.229+00	t
13640	24.9	2026-02-04 05:27:53.6+00	t
13642	24.875	2026-02-04 05:27:59.624+00	t
13644	24.875	2026-02-04 05:28:05.649+00	t
13652	24.9	2026-02-04 05:28:29.889+00	t
13654	24.4	2026-02-04 05:28:35.911+00	t
13661	24.9	2026-02-04 05:28:57.116+00	t
13669	24.9	2026-02-04 05:29:21.354+00	t
13671	24.9	2026-02-04 05:29:27.425+00	t
13679	24.9	2026-02-04 05:29:51.663+00	t
13691	24.9	2026-02-04 05:30:27.997+00	t
13693	24.9	2026-02-04 05:30:34.019+00	t
13701	24.9	2026-02-04 05:30:58.212+00	t
13703	24.9	2026-02-04 05:31:04.283+00	t
13719	24.9	2026-02-04 05:31:52.709+00	t
13728	24.9	2026-02-04 05:32:19.985+00	t
13730	24.9	2026-02-04 05:32:26.056+00	t
13738	24.4	2026-02-04 05:32:50.245+00	t
13740	24.9	2026-02-04 05:32:56.32+00	t
13749	24.9	2026-02-04 05:33:23.545+00	t
13751	24.9	2026-02-04 05:33:29.567+00	t
13753	24.9	2026-02-04 05:33:35.639+00	t
13762	24.9	2026-02-04 05:34:02.913+00	t
13764	24.9	2026-02-04 05:34:08.935+00	t
13766	24.9	2026-02-04 05:34:15.008+00	t
13769	24.9	2026-02-04 05:34:24.115+00	t
13781	24.9	2026-02-04 05:35:00.449+00	t
13783	24.4	2026-02-04 05:35:06.471+00	t
13791	24.9	2026-02-04 05:35:30.664+00	t
13793	24.9	2026-02-04 05:35:36.735+00	t
13798	24.9	2026-02-04 05:35:51.865+00	t
13804	24.9	2026-02-04 05:36:10.033+00	t
13806	24.9	2026-02-04 05:36:16.104+00	t
13813	24.4	2026-02-04 05:36:37.306+00	t
13820	24.875	2026-02-04 05:36:58.51+00	t
13828	24.4	2026-02-04 05:37:22.748+00	t
13830	24.875	2026-02-04 05:37:28.821+00	t
13835	24.875	2026-02-04 05:37:44.003+00	t
13139	24.9	2026-02-04 05:02:36.328+00	t
13148	24.9	2026-02-04 05:03:03.603+00	t
13153	24.9	2026-02-04 05:03:18.733+00	t
13158	24.9	2026-02-04 05:03:33.864+00	t
13163	24.9	2026-02-04 05:03:48.995+00	t
13167	24.9	2026-02-04 05:04:01.138+00	t
13172	24.9	2026-02-04 05:04:16.269+00	t
13177	24.9	2026-02-04 05:04:31.4+00	t
13182	24.9	2026-02-04 05:04:46.532+00	t
13186	24.9	2026-02-04 05:04:58.626+00	t
13191	24.4	2026-02-04 05:05:13.758+00	t
13196	24.9	2026-02-04 05:05:28.888+00	t
13201	24.4	2026-02-04 05:05:44.019+00	t
13205	24.425	2026-02-04 05:05:56.162+00	t
13210	24.4	2026-02-04 05:06:11.294+00	t
13215	24.9	2026-02-04 05:06:26.379+00	t
13220	24.9	2026-02-04 05:06:41.511+00	t
13224	24.925	2026-02-04 05:06:53.605+00	t
13229	24.9	2026-02-04 05:07:08.735+00	t
13234	24.925	2026-02-04 05:07:23.867+00	t
13239	24.925	2026-02-04 05:07:39.003+00	t
13248	24.9	2026-02-04 05:08:06.278+00	t
13253	24.925	2026-02-04 05:08:21.359+00	t
13258	24.925	2026-02-04 05:08:36.492+00	t
13263	24.925	2026-02-04 05:08:51.673+00	t
13267	24.925	2026-02-04 05:09:03.818+00	t
13272	24.425	2026-02-04 05:09:18.998+00	t
13277	24.925	2026-02-04 05:09:34.18+00	t
13282	24.925	2026-02-04 05:09:49.359+00	t
13286	24.925	2026-02-04 05:10:01.504+00	t
13291	24.9	2026-02-04 05:10:16.683+00	t
13296	24.925	2026-02-04 05:10:31.865+00	t
13301	24.925	2026-02-04 05:10:47.043+00	t
13305	24.9	2026-02-04 05:10:59.188+00	t
13310	24.925	2026-02-04 05:11:14.271+00	t
13315	24.425	2026-02-04 05:11:29.453+00	t
13320	24.925	2026-02-04 05:11:44.635+00	t
13324	24.925	2026-02-04 05:11:56.779+00	t
13329	24.925	2026-02-04 05:12:11.96+00	t
13334	24.925	2026-02-04 05:12:27.142+00	t
13339	24.925	2026-02-04 05:12:42.277+00	t
13343	24.925	2026-02-04 05:12:54.374+00	t
13348	24.925	2026-02-04 05:13:09.556+00	t
13353	24.925	2026-02-04 05:13:24.735+00	t
13358	24.425	2026-02-04 05:13:39.919+00	t
13367	24.925	2026-02-04 05:14:07.244+00	t
13372	24.925	2026-02-04 05:14:22.333+00	t
13377	24.925	2026-02-04 05:14:37.421+00	t
13382	24.425	2026-02-04 05:14:52.461+00	t
13386	24.925	2026-02-04 05:15:04.513+00	t
13391	24.925	2026-02-04 05:15:19.692+00	t
13396	24.925	2026-02-04 05:15:34.875+00	t
13401	24.925	2026-02-04 05:15:49.961+00	t
13405	24.925	2026-02-04 05:16:02.106+00	t
13410	24.925	2026-02-04 05:16:17.24+00	t
13415	24.925	2026-02-04 05:16:32.33+00	t
13420	24.925	2026-02-04 05:16:47.369+00	t
13424	24.925	2026-02-04 05:16:59.513+00	t
13429	24.925	2026-02-04 05:17:14.694+00	t
13434	24.925	2026-02-04 05:17:29.875+00	t
13439	24.925	2026-02-04 05:17:45.057+00	t
13443	24.925	2026-02-04 05:17:57.2+00	t
13448	24.925	2026-02-04 05:18:12.381+00	t
13453	24.925	2026-02-04 05:18:27.562+00	t
13458	24.925	2026-02-04 05:18:42.743+00	t
13462	24.925	2026-02-04 05:18:54.887+00	t
13467	24.425	2026-02-04 05:19:10.067+00	t
13472	24.925	2026-02-04 05:19:25.157+00	t
13477	24.925	2026-02-04 05:19:40.198+00	t
13486	24.925	2026-02-04 05:20:07.336+00	t
13491	24.9	2026-02-04 05:20:22.516+00	t
13496	24.9	2026-02-04 05:20:37.647+00	t
13501	24.4	2026-02-04 05:20:52.826+00	t
13505	24.9	2026-02-04 05:21:04.92+00	t
13508	24.9	2026-02-04 05:21:13.978+00	t
13514	24.9	2026-02-04 05:21:32.194+00	t
13519	24.9	2026-02-04 05:21:47.325+00	t
13526	24.4	2026-02-04 05:22:08.527+00	t
13528	24.9	2026-02-04 05:22:14.549+00	t
13541	24.9	2026-02-04 05:22:53.873+00	t
13543	24.4	2026-02-04 05:22:59.945+00	t
13545	24.9	2026-02-04 05:23:06.016+00	t
13553	24.9	2026-02-04 05:23:30.204+00	t
13555	24.9	2026-02-04 05:23:36.277+00	t
13562	24.9	2026-02-04 05:23:57.48+00	t
13576	24.9	2026-02-04 05:24:39.884+00	t
13578	24.9	2026-02-04 05:24:45.956+00	t
13583	24.9	2026-02-04 05:25:01.04+00	t
13585	24.9	2026-02-04 05:25:07.062+00	t
13599	24.9	2026-02-04 05:25:49.419+00	t
13602	24.9	2026-02-04 05:25:58.527+00	t
13609	24.9	2026-02-04 05:26:19.68+00	t
13611	24.9	2026-02-04 05:26:25.753+00	t
13619	24.9	2026-02-04 05:26:49.992+00	t
13632	24.9	2026-02-04 05:27:29.362+00	t
13634	24.9	2026-02-04 05:27:35.433+00	t
13641	24.875	2026-02-04 05:27:56.635+00	t
13650	24.875	2026-02-04 05:28:23.817+00	t
13655	24.9	2026-02-04 05:28:38.949+00	t
13657	24.9	2026-02-04 05:28:45.02+00	t
13662	24.9	2026-02-04 05:29:00.152+00	t
13664	24.9	2026-02-04 05:29:06.223+00	t
13673	24.9	2026-02-04 05:29:33.496+00	t
13676	24.9	2026-02-04 05:29:42.556+00	t
13678	24.9	2026-02-04 05:29:48.627+00	t
13680	24.9	2026-02-04 05:29:54.65+00	t
13683	24.9	2026-02-04 05:30:03.759+00	t
13686	24.9	2026-02-04 05:30:12.865+00	t
13687	24.9	2026-02-04 05:30:15.852+00	t
13692	24.9	2026-02-04 05:30:31.032+00	t
13694	24.9	2026-02-04 05:30:37.057+00	t
13705	24.9	2026-02-04 05:31:10.354+00	t
13707	24.9	2026-02-04 05:31:16.378+00	t
13715	24.9	2026-02-04 05:31:40.616+00	t
13717	24.4	2026-02-04 05:31:46.687+00	t
13722	24.9	2026-02-04 05:32:01.818+00	t
13724	24.9	2026-02-04 05:32:07.889+00	t
13726	24.9	2026-02-04 05:32:13.913+00	t
13735	24.4	2026-02-04 05:32:41.187+00	t
13737	24.9	2026-02-04 05:32:47.258+00	t
13745	24.9	2026-02-04 05:33:11.403+00	t
13747	24.9	2026-02-04 05:33:17.473+00	t
13755	24.4	2026-02-04 05:33:41.711+00	t
13757	24.9	2026-02-04 05:33:47.733+00	t
13765	24.9	2026-02-04 05:34:11.973+00	t
13767	24.9	2026-02-04 05:34:18.044+00	t
13775	24.9	2026-02-04 05:34:42.282+00	t
13777	24.9	2026-02-04 05:34:48.305+00	t
13792	24.9	2026-02-04 05:35:33.7+00	t
13794	24.9	2026-02-04 05:35:39.771+00	t
13801	24.9	2026-02-04 05:36:00.973+00	t
13808	24.9	2026-02-04 05:36:22.175+00	t
13810	24.9	2026-02-04 05:36:28.199+00	t
13821	24.875	2026-02-04 05:37:01.546+00	t
13823	24.9	2026-02-04 05:37:07.618+00	t
13834	24.375	2026-02-04 05:37:40.966+00	t
13796	24.9	2026-02-04 05:35:45.793+00	t
13800	24.9	2026-02-04 05:35:57.937+00	t
13802	24.9	2026-02-04 05:36:03.959+00	t
13814	24.9	2026-02-04 05:36:40.342+00	t
13816	24.875	2026-02-04 05:36:46.366+00	t
13819	24.875	2026-02-04 05:36:55.474+00	t
13825	24.9	2026-02-04 05:37:13.69+00	t
13827	24.9	2026-02-04 05:37:19.761+00	t
13832	24.875	2026-02-04 05:37:34.892+00	t
13837	24.375	2026-02-04 05:37:50.076+00	t
13839	24.875	2026-02-04 05:37:56.149+00	t
13844	24.375	2026-02-04 05:38:11.33+00	t
13846	24.875	2026-02-04 05:38:17.403+00	t
13854	24.375	2026-02-04 05:38:41.694+00	t
13856	24.875	2026-02-04 05:38:47.764+00	t
13871	24.9	2026-02-04 05:39:33.256+00	t
13873	24.9	2026-02-04 05:39:39.279+00	t
13878	24.9	2026-02-04 05:39:54.41+00	t
13881	24.875	2026-02-04 05:40:03.517+00	t
13883	24.875	2026-02-04 05:40:09.59+00	t
13888	24.4	2026-02-04 05:40:24.722+00	t
13893	24.9	2026-02-04 05:40:39.807+00	t
13898	24.4	2026-02-04 05:40:54.939+00	t
13904	24.4	2026-02-04 05:41:13.106+00	t
13906	24.9	2026-02-04 05:41:19.177+00	t
13911	24.65	2026-02-04 05:41:34.307+00	t
13920	24.375	2026-02-04 05:42:01.582+00	t
13922	24.625	2026-02-04 05:42:07.608+00	t
13925	24.875	2026-02-04 05:42:16.717+00	t
13930	24.9	2026-02-04 05:42:31.847+00	t
13932	24.9	2026-02-04 05:42:37.869+00	t
13935	24.875	2026-02-04 05:42:46.93+00	t
13940	24.875	2026-02-04 05:43:02.017+00	t
13942	24.375	2026-02-04 05:43:08.044+00	t
13803	24.9	2026-02-04 05:36:06.997+00	t
13811	24.9	2026-02-04 05:36:31.235+00	t
13818	24.875	2026-02-04 05:36:52.438+00	t
13822	24.875	2026-02-04 05:37:04.583+00	t
13831	24.875	2026-02-04 05:37:31.857+00	t
13833	24.875	2026-02-04 05:37:37.929+00	t
13840	24.375	2026-02-04 05:37:59.185+00	t
13845	24.875	2026-02-04 05:38:14.367+00	t
13862	24.875	2026-02-04 05:39:05.982+00	t
13867	24.9	2026-02-04 05:39:21.112+00	t
13869	24.875	2026-02-04 05:39:27.185+00	t
13872	24.9	2026-02-04 05:39:36.242+00	t
13877	24.4	2026-02-04 05:39:51.373+00	t
13884	24.9	2026-02-04 05:40:12.578+00	t
13886	24.9	2026-02-04 05:40:18.65+00	t
13891	24.875	2026-02-04 05:40:33.782+00	t
13899	24.9	2026-02-04 05:40:57.974+00	t
13913	24.9	2026-02-04 05:41:40.378+00	t
13918	24.875	2026-02-04 05:41:55.509+00	t
13924	24.875	2026-02-04 05:42:13.681+00	t
13926	24.9	2026-02-04 05:42:19.752+00	t
13931	24.9	2026-02-04 05:42:34.882+00	t
13936	24.875	2026-02-04 05:42:49.967+00	t
13812	24.9	2026-02-04 05:36:34.27+00	t
13815	24.9	2026-02-04 05:36:43.328+00	t
13817	24.875	2026-02-04 05:36:49.402+00	t
13824	24.9	2026-02-04 05:37:10.654+00	t
13826	24.9	2026-02-04 05:37:16.726+00	t
13829	24.4	2026-02-04 05:37:25.785+00	t
13838	24.875	2026-02-04 05:37:53.114+00	t
13842	24.875	2026-02-04 05:38:05.259+00	t
13847	24.875	2026-02-04 05:38:20.439+00	t
13849	24.875	2026-02-04 05:38:26.512+00	t
13852	24.875	2026-02-04 05:38:35.618+00	t
13857	24.875	2026-02-04 05:38:50.8+00	t
13859	24.875	2026-02-04 05:38:56.873+00	t
13864	24.875	2026-02-04 05:39:12.053+00	t
13866	24.9	2026-02-04 05:39:18.127+00	t
13874	24.9	2026-02-04 05:39:42.315+00	t
13876	24.4	2026-02-04 05:39:48.386+00	t
13887	24.9	2026-02-04 05:40:21.686+00	t
13889	24.875	2026-02-04 05:40:27.758+00	t
13897	24.9	2026-02-04 05:40:51.903+00	t
13901	24.9	2026-02-04 05:41:04.045+00	t
13907	24.9	2026-02-04 05:41:22.212+00	t
13909	24.9	2026-02-04 05:41:28.234+00	t
13917	24.875	2026-02-04 05:41:52.474+00	t
13921	24.875	2026-02-04 05:42:04.619+00	t
13933	24.9	2026-02-04 05:42:40.908+00	t
13938	24.375	2026-02-04 05:42:55.994+00	t
13836	24.875	2026-02-04 05:37:47.039+00	t
13848	24.875	2026-02-04 05:38:23.476+00	t
13850	24.875	2026-02-04 05:38:29.547+00	t
13855	24.875	2026-02-04 05:38:44.728+00	t
13860	24.875	2026-02-04 05:38:59.91+00	t
13865	24.9	2026-02-04 05:39:15.09+00	t
13870	24.9	2026-02-04 05:39:30.22+00	t
13875	24.9	2026-02-04 05:39:45.35+00	t
13879	24.9	2026-02-04 05:39:57.446+00	t
13882	24.9	2026-02-04 05:40:06.554+00	t
13894	24.4	2026-02-04 05:40:42.843+00	t
13896	24.9	2026-02-04 05:40:48.867+00	t
13903	24.9	2026-02-04 05:41:10.07+00	t
13908	24.9	2026-02-04 05:41:25.248+00	t
13914	24.9	2026-02-04 05:41:43.414+00	t
13916	24.875	2026-02-04 05:41:49.438+00	t
13923	24.375	2026-02-04 05:42:10.644+00	t
13928	24.4	2026-02-04 05:42:25.775+00	t
13937	24.375	2026-02-04 05:42:53.005+00	t
13941	24.875	2026-02-04 05:43:05.056+00	t
13841	24.875	2026-02-04 05:38:02.223+00	t
13843	24.875	2026-02-04 05:38:08.295+00	t
13851	24.875	2026-02-04 05:38:32.583+00	t
13853	24.625	2026-02-04 05:38:38.655+00	t
13858	24.875	2026-02-04 05:38:53.836+00	t
13861	24.875	2026-02-04 05:39:02.945+00	t
13863	24.875	2026-02-04 05:39:09.018+00	t
13868	24.9	2026-02-04 05:39:24.149+00	t
13880	24.9	2026-02-04 05:40:00.482+00	t
13885	24.9	2026-02-04 05:40:15.614+00	t
13890	24.875	2026-02-04 05:40:30.745+00	t
13892	24.9	2026-02-04 05:40:36.77+00	t
13895	24.9	2026-02-04 05:40:45.83+00	t
13900	24.9	2026-02-04 05:41:01.01+00	t
13902	24.4	2026-02-04 05:41:07.032+00	t
13905	24.65	2026-02-04 05:41:16.141+00	t
13910	24.4	2026-02-04 05:41:31.271+00	t
13912	24.9	2026-02-04 05:41:37.342+00	t
13915	24.9	2026-02-04 05:41:46.4+00	t
13919	24.375	2026-02-04 05:41:58.545+00	t
13927	24.9	2026-02-04 05:42:22.789+00	t
13929	24.4	2026-02-04 05:42:28.811+00	t
13934	24.9	2026-02-04 05:42:43.944+00	t
13939	24.875	2026-02-04 05:42:59.006+00	t
13943	24.9	2026-02-04 05:43:14.093+00	t
13944	24.9	2026-02-04 05:43:17.079+00	t
13945	24.4	2026-02-04 05:43:20.117+00	t
13946	24.9	2026-02-04 05:43:23.128+00	t
13947	24.9	2026-02-04 05:43:26.166+00	t
13948	24.4	2026-02-04 05:43:29.176+00	t
13949	24.9	2026-02-04 05:43:32.214+00	t
13950	24.9	2026-02-04 05:43:35.224+00	t
13951	24.9	2026-02-04 05:43:38.262+00	t
13952	24.9	2026-02-04 05:43:41.299+00	t
13953	24.9	2026-02-04 05:43:44.286+00	t
13954	24.9	2026-02-04 05:43:47.323+00	t
13955	24.9	2026-02-04 05:43:50.334+00	t
13956	24.9	2026-02-04 05:43:53.372+00	t
13957	24.9	2026-02-04 05:43:56.382+00	t
13958	24.9	2026-02-04 05:43:59.42+00	t
13959	24.9	2026-02-04 05:44:02.43+00	t
13960	24.9	2026-02-04 05:44:05.467+00	t
13961	24.4	2026-02-04 05:44:08.479+00	t
13962	24.9	2026-02-04 05:44:11.517+00	t
13963	24.9	2026-02-04 05:44:14.554+00	t
13964	24.9	2026-02-04 05:44:17.541+00	t
13965	24.4	2026-02-04 05:44:20.578+00	t
13966	24.9	2026-02-04 05:44:23.588+00	t
13967	24.9	2026-02-04 05:44:26.626+00	t
13968	24.9	2026-02-04 05:44:29.636+00	t
13969	24.9	2026-02-04 05:44:32.673+00	t
13970	24.9	2026-02-04 05:44:35.71+00	t
13971	24.9	2026-02-04 05:44:38.697+00	t
13972	24.9	2026-02-04 05:44:41.735+00	t
13973	24.9	2026-02-04 05:44:44.747+00	t
13974	24.9	2026-02-04 05:44:47.785+00	t
13975	24.9	2026-02-04 05:44:50.772+00	t
13976	24.9	2026-02-04 05:44:53.809+00	t
13977	24.9	2026-02-04 05:44:56.821+00	t
13978	24.9	2026-02-04 05:44:59.859+00	t
13979	24.9	2026-02-04 05:45:02.87+00	t
13980	24.9	2026-02-04 05:45:05.908+00	t
13981	24.9	2026-02-04 05:45:08.919+00	t
13982	24.9	2026-02-04 05:45:11.956+00	t
13983	24.9	2026-02-04 05:45:14.967+00	t
13984	24.9	2026-02-04 05:45:18.004+00	t
13985	24.9	2026-02-04 05:45:21.014+00	t
13986	24.9	2026-02-04 05:45:24.052+00	t
13987	24.9	2026-02-04 05:45:27.089+00	t
13988	24.9	2026-02-04 05:45:30.076+00	t
13989	24.9	2026-02-04 05:45:33.113+00	t
13990	24.9	2026-02-04 05:45:36.124+00	t
13991	24.9	2026-02-04 05:45:39.162+00	t
13992	24.9	2026-02-04 05:45:42.172+00	t
13993	24.9	2026-02-04 05:45:45.209+00	t
13994	24.9	2026-02-04 05:45:48.219+00	t
13995	24.9	2026-02-04 05:45:51.258+00	t
13996	24.9	2026-02-04 05:45:54.295+00	t
13997	24.4	2026-02-04 05:45:57.282+00	t
13998	24.9	2026-02-04 05:46:00.319+00	t
13999	24.65	2026-02-04 05:46:03.33+00	t
14000	24.9	2026-02-04 05:46:06.368+00	t
14001	24.9	2026-02-04 05:46:09.354+00	t
14002	24.9	2026-02-04 05:46:12.393+00	t
14003	24.9	2026-02-04 05:46:15.43+00	t
14004	24.4	2026-02-04 05:46:18.415+00	t
14005	24.9	2026-02-04 05:46:21.453+00	t
14006	24.4	2026-02-04 05:46:24.463+00	t
14007	24.4	2026-02-04 05:46:27.501+00	t
14008	24.9	2026-02-04 05:46:30.511+00	t
14009	24.9	2026-02-04 05:46:33.548+00	t
14010	24.9	2026-02-04 05:46:36.585+00	t
14011	24.9	2026-02-04 05:46:39.572+00	t
14012	24.9	2026-02-04 05:46:42.609+00	t
14013	24.9	2026-02-04 05:46:45.62+00	t
14014	24.875	2026-02-04 05:46:48.658+00	t
14015	24.4	2026-02-04 05:46:51.696+00	t
14016	24.9	2026-02-04 05:46:54.682+00	t
14017	24.9	2026-02-04 05:46:57.72+00	t
14018	24.9	2026-02-04 05:47:00.756+00	t
14019	24.9	2026-02-04 05:47:03.743+00	t
14020	24.9	2026-02-04 05:47:06.781+00	t
14021	24.9	2026-02-04 05:47:09.791+00	t
14022	24.9	2026-02-04 05:47:12.828+00	t
14023	24.9	2026-02-04 05:47:15.839+00	t
14024	24.9	2026-02-04 05:47:18.876+00	t
14025	24.9	2026-02-04 05:47:21.913+00	t
14026	24.9	2026-02-04 05:47:24.899+00	t
14027	24.9	2026-02-04 05:47:27.938+00	t
14028	24.875	2026-02-04 05:47:30.949+00	t
14029	24.875	2026-02-04 05:47:33.96+00	t
14030	24.875	2026-02-04 05:47:36.998+00	t
14031	24.875	2026-02-04 05:47:40.035+00	t
14032	24.875	2026-02-04 05:47:43.073+00	t
14033	24.875	2026-02-04 05:47:46.062+00	t
14034	24.875	2026-02-04 05:47:49.074+00	t
14035	24.875	2026-02-04 05:47:52.085+00	t
14036	24.875	2026-02-04 05:47:55.123+00	t
14037	24.875	2026-02-04 05:47:58.111+00	t
14038	24.875	2026-02-04 05:48:01.122+00	t
14039	24.875	2026-02-04 05:48:04.16+00	t
14040	24.625	2026-02-04 05:48:07.149+00	t
14041	24.875	2026-02-04 05:48:10.186+00	t
14042	24.875	2026-02-04 05:48:13.175+00	t
14043	24.875	2026-02-04 05:48:16.212+00	t
14044	24.875	2026-02-04 05:48:19.201+00	t
14045	24.875	2026-02-04 05:48:22.212+00	t
14046	24.875	2026-02-04 05:48:25.249+00	t
14047	24.875	2026-02-04 05:48:28.238+00	t
14048	24.875	2026-02-04 05:48:31.249+00	t
14049	24.875	2026-02-04 05:48:34.287+00	t
14050	24.875	2026-02-04 05:48:37.275+00	t
14051	24.875	2026-02-04 05:48:40.287+00	t
14052	24.875	2026-02-04 05:48:43.324+00	t
14053	24.875	2026-02-04 05:48:46.362+00	t
14054	24.625	2026-02-04 05:48:49.399+00	t
14055	24.375	2026-02-04 05:48:52.39+00	t
14057	24.875	2026-02-04 05:48:58.41+00	t
14058	24.875	2026-02-04 05:49:01.448+00	t
14060	24.875	2026-02-04 05:49:07.474+00	t
14062	24.875	2026-02-04 05:49:13.5+00	t
14064	24.875	2026-02-04 05:49:19.576+00	t
14066	24.875	2026-02-04 05:49:25.602+00	t
14068	24.875	2026-02-04 05:49:31.628+00	t
14070	24.875	2026-02-04 05:49:37.654+00	t
14072	24.625	2026-02-04 05:49:43.703+00	t
14074	24.625	2026-02-04 05:49:49.776+00	t
14076	24.625	2026-02-04 05:49:55.802+00	t
14079	24.875	2026-02-04 05:50:04.814+00	t
14081	24.625	2026-02-04 05:50:10.864+00	t
14083	24.375	2026-02-04 05:50:16.889+00	t
14085	24.375	2026-02-04 05:50:22.915+00	t
14087	24.875	2026-02-04 05:50:28.915+00	t
14089	24.375	2026-02-04 05:50:34.942+00	t
14091	24.875	2026-02-04 05:50:40.992+00	t
14093	24.875	2026-02-04 05:50:46.991+00	t
14095	24.375	2026-02-04 05:50:53.017+00	t
14097	24.875	2026-02-04 05:50:59.066+00	t
14098	24.375	2026-02-04 05:51:02.054+00	t
14100	24.875	2026-02-04 05:51:08.103+00	t
14102	24.875	2026-02-04 05:51:14.128+00	t
14104	24.875	2026-02-04 05:51:20.152+00	t
14106	24.625	2026-02-04 05:51:26.227+00	t
14108	24.625	2026-02-04 05:51:32.226+00	t
14110	24.875	2026-02-04 05:51:38.253+00	t
14112	24.875	2026-02-04 05:51:44.278+00	t
14114	24.875	2026-02-04 05:51:50.304+00	t
14116	24.625	2026-02-04 05:51:56.353+00	t
14119	24.625	2026-02-04 05:52:05.366+00	t
14121	24.375	2026-02-04 05:52:11.393+00	t
14123	24.625	2026-02-04 05:52:17.441+00	t
14125	24.625	2026-02-04 05:52:23.514+00	t
14127	24.625	2026-02-04 05:52:29.538+00	t
14129	24.625	2026-02-04 05:52:35.613+00	t
14131	24.625	2026-02-04 05:52:41.686+00	t
14133	24.625	2026-02-04 05:52:47.712+00	t
14135	24.625	2026-02-04 05:52:53.738+00	t
14137	24.875	2026-02-04 05:52:59.813+00	t
14139	24.875	2026-02-04 05:53:05.837+00	t
14141	24.625	2026-02-04 05:53:11.862+00	t
14143	24.625	2026-02-04 05:53:17.91+00	t
14145	24.875	2026-02-04 05:53:23.984+00	t
14147	24.625	2026-02-04 05:53:30.058+00	t
14149	24.625	2026-02-04 05:53:36.084+00	t
14151	24.375	2026-02-04 05:53:42.108+00	t
14153	24.875	2026-02-04 05:53:48.183+00	t
14155	24.625	2026-02-04 05:53:54.209+00	t
14157	24.625	2026-02-04 05:54:00.232+00	t
14158	24.875	2026-02-04 05:54:03.269+00	t
14160	24.625	2026-02-04 05:54:09.317+00	t
14162	24.875	2026-02-04 05:54:15.392+00	t
14163	24.875	2026-02-04 05:54:18.378+00	t
14166	24.375	2026-02-04 05:54:27.491+00	t
14169	24.875	2026-02-04 05:54:36.502+00	t
14172	24.6	2026-02-04 05:54:45.615+00	t
14175	24.85	2026-02-04 05:54:54.727+00	t
14180	24.375	2026-02-04 05:55:09.816+00	t
14183	24.625	2026-02-04 05:55:18.879+00	t
14186	24.375	2026-02-04 05:55:27.939+00	t
14189	24.625	2026-02-04 05:55:36.952+00	t
14192	24.375	2026-02-04 05:55:46.065+00	t
14195	24.625	2026-02-04 05:55:55.128+00	t
14200	24.875	2026-02-04 05:56:10.262+00	t
14203	24.875	2026-02-04 05:56:19.375+00	t
14206	24.625	2026-02-04 05:56:28.436+00	t
14209	24.875	2026-02-04 05:56:37.497+00	t
14212	24.875	2026-02-04 05:56:46.557+00	t
14215	24.875	2026-02-04 05:56:55.619+00	t
14220	24.875	2026-02-04 05:57:10.709+00	t
14223	24.625	2026-02-04 05:57:19.77+00	t
14226	24.875	2026-02-04 05:57:28.833+00	t
14229	24.875	2026-02-04 05:57:37.945+00	t
14056	24.875	2026-02-04 05:48:55.399+00	t
14059	24.875	2026-02-04 05:49:04.436+00	t
14061	24.875	2026-02-04 05:49:10.463+00	t
14063	24.375	2026-02-04 05:49:16.538+00	t
14065	24.375	2026-02-04 05:49:22.613+00	t
14067	24.875	2026-02-04 05:49:28.641+00	t
14069	24.875	2026-02-04 05:49:34.666+00	t
14071	24.625	2026-02-04 05:49:40.665+00	t
14073	24.625	2026-02-04 05:49:46.74+00	t
14075	24.875	2026-02-04 05:49:52.764+00	t
14077	24.375	2026-02-04 05:49:58.789+00	t
14078	24.625	2026-02-04 05:50:01.827+00	t
14080	24.625	2026-02-04 05:50:07.825+00	t
14082	24.875	2026-02-04 05:50:13.852+00	t
14084	24.375	2026-02-04 05:50:19.878+00	t
14086	24.375	2026-02-04 05:50:25.904+00	t
14088	24.375	2026-02-04 05:50:31.953+00	t
14090	24.625	2026-02-04 05:50:37.953+00	t
14092	24.875	2026-02-04 05:50:43.98+00	t
14094	24.375	2026-02-04 05:50:50.028+00	t
14096	24.375	2026-02-04 05:50:56.028+00	t
14099	24.625	2026-02-04 05:51:05.065+00	t
14101	24.625	2026-02-04 05:51:11.14+00	t
14103	24.625	2026-02-04 05:51:17.14+00	t
14105	24.625	2026-02-04 05:51:23.19+00	t
14107	24.875	2026-02-04 05:51:29.214+00	t
14109	24.875	2026-02-04 05:51:35.264+00	t
14111	24.625	2026-02-04 05:51:41.291+00	t
14113	24.875	2026-02-04 05:51:47.315+00	t
14115	24.625	2026-02-04 05:51:53.315+00	t
14117	24.625	2026-02-04 05:51:59.341+00	t
14118	24.625	2026-02-04 05:52:02.379+00	t
14120	24.625	2026-02-04 05:52:08.405+00	t
14122	24.625	2026-02-04 05:52:14.403+00	t
14124	24.625	2026-02-04 05:52:20.478+00	t
14126	24.875	2026-02-04 05:52:26.551+00	t
14128	24.875	2026-02-04 05:52:32.576+00	t
14130	24.625	2026-02-04 05:52:38.65+00	t
14132	24.875	2026-02-04 05:52:44.723+00	t
14134	24.875	2026-02-04 05:52:50.751+00	t
14136	24.625	2026-02-04 05:52:56.776+00	t
14138	24.625	2026-02-04 05:53:02.85+00	t
14140	24.625	2026-02-04 05:53:08.876+00	t
14142	24.625	2026-02-04 05:53:14.899+00	t
14144	24.625	2026-02-04 05:53:20.948+00	t
14146	24.625	2026-02-04 05:53:27.021+00	t
14148	24.625	2026-02-04 05:53:33.046+00	t
14150	24.625	2026-02-04 05:53:39.07+00	t
14152	24.875	2026-02-04 05:53:45.146+00	t
14154	24.625	2026-02-04 05:53:51.169+00	t
14156	24.875	2026-02-04 05:53:57.194+00	t
14159	24.625	2026-02-04 05:54:06.28+00	t
14161	24.375	2026-02-04 05:54:12.354+00	t
14164	24.875	2026-02-04 05:54:21.417+00	t
14165	24.875	2026-02-04 05:54:24.454+00	t
14167	24.875	2026-02-04 05:54:30.478+00	t
14168	24.625	2026-02-04 05:54:33.516+00	t
14170	24.375	2026-02-04 05:54:39.541+00	t
14171	24.6	2026-02-04 05:54:42.578+00	t
14173	24.35	2026-02-04 05:54:48.652+00	t
14174	24.85	2026-02-04 05:54:51.689+00	t
14176	24.6	2026-02-04 05:54:57.716+00	t
14177	24.85	2026-02-04 05:55:00.754+00	t
14178	24.625	2026-02-04 05:55:03.742+00	t
14179	24.625	2026-02-04 05:55:06.779+00	t
14181	24.625	2026-02-04 05:55:12.854+00	t
14182	24.875	2026-02-04 05:55:15.84+00	t
14184	24.875	2026-02-04 05:55:21.865+00	t
14185	24.625	2026-02-04 05:55:24.903+00	t
14187	24.875	2026-02-04 05:55:30.927+00	t
14188	24.625	2026-02-04 05:55:33.966+00	t
14190	24.375	2026-02-04 05:55:39.989+00	t
14191	24.375	2026-02-04 05:55:43.027+00	t
14193	24.625	2026-02-04 05:55:49.053+00	t
14194	24.375	2026-02-04 05:55:52.092+00	t
14196	24.875	2026-02-04 05:55:58.165+00	t
14197	24.875	2026-02-04 05:56:01.202+00	t
14198	24.625	2026-02-04 05:56:04.239+00	t
14199	24.875	2026-02-04 05:56:07.275+00	t
14201	24.875	2026-02-04 05:56:13.301+00	t
14202	24.375	2026-02-04 05:56:16.337+00	t
14204	24.625	2026-02-04 05:56:22.411+00	t
14205	24.625	2026-02-04 05:56:25.398+00	t
14207	24.375	2026-02-04 05:56:31.473+00	t
14208	24.875	2026-02-04 05:56:34.46+00	t
14210	24.875	2026-02-04 05:56:40.534+00	t
14211	24.875	2026-02-04 05:56:43.571+00	t
14213	24.875	2026-02-04 05:56:49.596+00	t
14214	24.875	2026-02-04 05:56:52.582+00	t
14216	24.875	2026-02-04 05:56:58.656+00	t
14217	24.875	2026-02-04 05:57:01.694+00	t
14218	24.625	2026-02-04 05:57:04.682+00	t
14219	24.875	2026-02-04 05:57:07.721+00	t
14221	24.875	2026-02-04 05:57:13.746+00	t
14222	24.875	2026-02-04 05:57:16.733+00	t
14224	24.375	2026-02-04 05:57:22.808+00	t
14225	24.875	2026-02-04 05:57:25.796+00	t
14227	24.375	2026-02-04 05:57:31.871+00	t
14228	24.625	2026-02-04 05:57:34.908+00	t
14230	24.875	2026-02-04 05:57:40.934+00	t
14231	24.625	2026-02-04 05:57:43.972+00	t
14232	24.375	2026-02-04 05:57:46.959+00	t
14233	24.875	2026-02-04 05:57:49.997+00	t
14234	24.625	2026-02-04 05:57:52.985+00	t
14235	24.875	2026-02-04 05:57:56.023+00	t
14236	24.625	2026-02-04 05:57:59.011+00	t
14237	24.875	2026-02-04 05:58:02.049+00	t
14238	24.875	2026-02-04 05:58:05.087+00	t
14239	24.875	2026-02-04 05:58:08.124+00	t
14240	24.875	2026-02-04 05:58:11.162+00	t
14241	24.375	2026-02-04 05:58:14.151+00	t
14242	24.625	2026-02-04 05:58:17.163+00	t
14243	24.625	2026-02-04 05:58:20.2+00	t
14244	24.625	2026-02-04 05:58:23.188+00	t
14245	24.875	2026-02-04 05:58:26.227+00	t
14246	24.875	2026-02-04 05:58:29.214+00	t
14247	24.875	2026-02-04 05:58:32.252+00	t
14248	24.875	2026-02-04 05:58:35.24+00	t
14249	24.625	2026-02-04 05:58:38.251+00	t
14250	24.875	2026-02-04 05:58:41.29+00	t
14251	24.875	2026-02-04 05:58:44.279+00	t
14252	24.875	2026-02-04 05:58:47.316+00	t
14253	24.875	2026-02-04 05:58:50.305+00	t
14254	24.875	2026-02-04 05:58:53.343+00	t
14255	24.625	2026-02-04 05:58:56.332+00	t
14256	24.625	2026-02-04 05:58:59.369+00	t
14257	24.875	2026-02-04 05:59:02.357+00	t
14258	24.875	2026-02-04 05:59:05.396+00	t
14259	24.625	2026-02-04 05:59:08.383+00	t
14260	24.375	2026-02-04 05:59:11.422+00	t
14261	24.875	2026-02-04 05:59:14.411+00	t
14262	24.875	2026-02-04 05:59:17.422+00	t
14263	24.625	2026-02-04 05:59:20.459+00	t
14264	24.375	2026-02-04 05:59:23.447+00	t
14265	24.875	2026-02-04 05:59:26.458+00	t
14266	24.625	2026-02-04 05:59:29.496+00	t
14267	24.625	2026-02-04 05:59:32.483+00	t
14270	24.375	2026-02-04 05:59:41.548+00	t
14273	24.875	2026-02-04 05:59:50.585+00	t
14276	24.625	2026-02-04 05:59:59.622+00	t
14278	24.875	2026-02-04 06:00:05.621+00	t
14281	24.875	2026-02-04 06:00:14.685+00	t
14284	24.375	2026-02-04 06:00:23.746+00	t
14287	24.375	2026-02-04 06:00:32.783+00	t
14290	24.875	2026-02-04 06:00:41.798+00	t
14293	24.875	2026-02-04 06:00:50.911+00	t
14296	24.875	2026-02-04 06:00:59.975+00	t
14298	24.875	2026-02-04 06:01:06.002+00	t
14301	24.875	2026-02-04 06:01:15.039+00	t
14304	24.375	2026-02-04 06:01:24.102+00	t
14307	24.875	2026-02-04 06:01:33.117+00	t
14310	24.875	2026-02-04 06:01:42.155+00	t
14313	24.875	2026-02-04 06:01:51.194+00	t
14316	24.375	2026-02-04 06:02:00.231+00	t
14318	24.375	2026-02-04 06:02:06.28+00	t
14321	24.875	2026-02-04 06:02:15.295+00	t
14324	24.875	2026-02-04 06:02:24.359+00	t
14327	24.875	2026-02-04 06:02:33.371+00	t
14330	24.375	2026-02-04 06:02:42.409+00	t
14333	24.9	2026-02-04 06:02:51.472+00	t
14336	24.9	2026-02-04 06:03:00.531+00	t
14338	24.875	2026-02-04 06:03:06.607+00	t
14341	24.625	2026-02-04 06:03:15.646+00	t
14344	24.625	2026-02-04 06:03:24.66+00	t
14347	24.875	2026-02-04 06:03:33.773+00	t
14350	24.9	2026-02-04 06:03:42.786+00	t
14353	24.875	2026-02-04 06:03:51.872+00	t
14356	24.9	2026-02-04 06:04:00.957+00	t
14358	24.9	2026-02-04 06:04:06.98+00	t
14361	24.9	2026-02-04 06:04:16.044+00	t
14364	24.875	2026-02-04 06:04:25.105+00	t
14367	24.875	2026-02-04 06:04:34.164+00	t
14370	24.375	2026-02-04 06:04:43.277+00	t
14373	24.4	2026-02-04 06:04:52.316+00	t
14376	24.9	2026-02-04 06:05:01.352+00	t
14378	24.9	2026-02-04 06:05:07.402+00	t
14381	24.9	2026-02-04 06:05:16.488+00	t
14384	24.4	2026-02-04 06:05:25.546+00	t
14387	24.9	2026-02-04 06:05:34.606+00	t
14390	24.9	2026-02-04 06:05:43.693+00	t
14393	24.9	2026-02-04 06:05:52.751+00	t
14396	24.9	2026-02-04 06:06:01.812+00	t
14398	24.9	2026-02-04 06:06:07.861+00	t
14401	24.4	2026-02-04 06:06:16.947+00	t
14404	24.9	2026-02-04 06:06:26.006+00	t
14407	24.9	2026-02-04 06:06:35.067+00	t
14410	24.4	2026-02-04 06:06:44.153+00	t
14413	24.9	2026-02-04 06:06:53.237+00	t
14416	24.9	2026-02-04 06:07:02.273+00	t
14418	24.9	2026-02-04 06:07:08.299+00	t
14421	24.9	2026-02-04 06:07:17.386+00	t
14424	24.9	2026-02-04 06:07:26.446+00	t
14427	24.9	2026-02-04 06:07:35.531+00	t
14430	24.9	2026-02-04 06:07:44.616+00	t
14433	24.925	2026-02-04 06:07:53.679+00	t
14436	24.925	2026-02-04 06:08:02.693+00	t
14438	24.9	2026-02-04 06:08:08.741+00	t
14441	24.9	2026-02-04 06:08:17.803+00	t
14444	24.9	2026-02-04 06:08:26.839+00	t
14447	24.9	2026-02-04 06:08:35.927+00	t
14450	24.9	2026-02-04 06:08:44.987+00	t
14453	24.65	2026-02-04 06:08:54.071+00	t
14456	24.9	2026-02-04 06:09:03.131+00	t
14458	24.4	2026-02-04 06:09:09.202+00	t
14461	24.4	2026-02-04 06:09:18.309+00	t
14464	24.9	2026-02-04 06:09:27.369+00	t
14467	24.425	2026-02-04 06:09:36.478+00	t
14470	24.925	2026-02-04 06:09:45.542+00	t
14473	24.925	2026-02-04 06:09:54.556+00	t
14476	24.425	2026-02-04 06:10:03.618+00	t
14478	24.925	2026-02-04 06:10:09.644+00	t
14481	24.925	2026-02-04 06:10:18.658+00	t
14484	24.425	2026-02-04 06:10:27.766+00	t
14487	24.425	2026-02-04 06:10:36.83+00	t
14490	24.925	2026-02-04 06:10:45.844+00	t
14493	24.925	2026-02-04 06:10:54.908+00	t
14496	24.925	2026-02-04 06:11:03.922+00	t
14498	24.925	2026-02-04 06:11:09.995+00	t
14501	24.425	2026-02-04 06:11:19.104+00	t
14504	24.925	2026-02-04 06:11:28.215+00	t
14507	24.925	2026-02-04 06:11:37.323+00	t
14510	24.95	2026-02-04 06:11:46.382+00	t
14513	24.95	2026-02-04 06:11:55.49+00	t
14518	24.95	2026-02-04 06:12:10.62+00	t
14521	24.95	2026-02-04 06:12:19.68+00	t
14524	24.45	2026-02-04 06:12:28.787+00	t
14527	24.45	2026-02-04 06:12:37.848+00	t
14530	24.95	2026-02-04 06:12:46.906+00	t
14533	24.45	2026-02-04 06:12:55.966+00	t
14538	24.95	2026-02-04 06:13:11.095+00	t
14541	24.95	2026-02-04 06:13:20.156+00	t
14544	24.45	2026-02-04 06:13:29.215+00	t
14547	24.95	2026-02-04 06:13:38.324+00	t
14550	24.95	2026-02-04 06:13:47.431+00	t
14553	24.95	2026-02-04 06:13:56.49+00	t
14558	24.95	2026-02-04 06:14:11.621+00	t
14561	24.45	2026-02-04 06:14:20.728+00	t
14564	24.95	2026-02-04 06:14:29.786+00	t
14567	24.975	2026-02-04 06:14:38.895+00	t
14570	24.475	2026-02-04 06:14:47.959+00	t
14573	24.975	2026-02-04 06:14:57.022+00	t
14578	24.975	2026-02-04 06:15:12.106+00	t
14581	24.975	2026-02-04 06:15:21.168+00	t
14584	24.975	2026-02-04 06:15:30.23+00	t
14587	24.975	2026-02-04 06:15:39.244+00	t
14590	24.475	2026-02-04 06:15:48.307+00	t
14593	24.975	2026-02-04 06:15:57.321+00	t
14598	24.975	2026-02-04 06:16:12.41+00	t
14601	24.975	2026-02-04 06:16:21.424+00	t
14604	24.475	2026-02-04 06:16:30.487+00	t
14607	24.975	2026-02-04 06:16:39.5+00	t
14610	24.975	2026-02-04 06:16:48.563+00	t
14613	24.975	2026-02-04 06:16:57.577+00	t
14618	24.975	2026-02-04 06:17:12.665+00	t
14621	24.475	2026-02-04 06:17:21.679+00	t
14624	24.975	2026-02-04 06:17:30.742+00	t
14627	24.975	2026-02-04 06:17:39.757+00	t
14630	24.975	2026-02-04 06:17:48.819+00	t
14633	24.975	2026-02-04 06:17:57.833+00	t
14638	24.975	2026-02-04 06:18:12.921+00	t
14641	24.475	2026-02-04 06:18:21.935+00	t
14644	24.975	2026-02-04 06:18:30.998+00	t
14647	24.975	2026-02-04 06:18:40.012+00	t
14650	24.975	2026-02-04 06:18:49.075+00	t
14653	25.0	2026-02-04 06:18:58.135+00	t
14658	24.75	2026-02-04 06:19:13.267+00	t
14661	24.5	2026-02-04 06:19:22.373+00	t
14664	24.5	2026-02-04 06:19:31.433+00	t
14667	25.0	2026-02-04 06:19:40.54+00	t
14670	24.5	2026-02-04 06:19:49.598+00	t
14673	24.75	2026-02-04 06:19:58.707+00	t
14678	25.0	2026-02-04 06:20:13.838+00	t
14268	24.875	2026-02-04 05:59:35.521+00	t
14271	24.375	2026-02-04 05:59:44.537+00	t
14274	24.375	2026-02-04 05:59:53.574+00	t
14279	24.375	2026-02-04 06:00:08.659+00	t
14282	24.875	2026-02-04 06:00:17.697+00	t
14285	24.875	2026-02-04 06:00:26.734+00	t
14288	24.875	2026-02-04 06:00:35.772+00	t
14291	24.875	2026-02-04 06:00:44.836+00	t
14294	24.875	2026-02-04 06:00:53.949+00	t
14299	24.875	2026-02-04 06:01:09.039+00	t
14302	24.875	2026-02-04 06:01:18.076+00	t
14305	24.375	2026-02-04 06:01:27.091+00	t
14308	24.375	2026-02-04 06:01:36.155+00	t
14311	24.875	2026-02-04 06:01:45.166+00	t
14314	24.375	2026-02-04 06:01:54.205+00	t
14319	24.625	2026-02-04 06:02:09.27+00	t
14322	24.375	2026-02-04 06:02:18.333+00	t
14325	24.375	2026-02-04 06:02:27.348+00	t
14328	24.875	2026-02-04 06:02:36.409+00	t
14331	24.875	2026-02-04 06:02:45.446+00	t
14334	24.9	2026-02-04 06:02:54.484+00	t
14339	24.875	2026-02-04 06:03:09.596+00	t
14342	24.625	2026-02-04 06:03:18.633+00	t
14345	24.875	2026-02-04 06:03:27.698+00	t
14348	24.875	2026-02-04 06:03:36.762+00	t
14351	24.4	2026-02-04 06:03:45.827+00	t
14354	24.9	2026-02-04 06:03:54.909+00	t
14359	24.875	2026-02-04 06:04:10.018+00	t
14362	24.9	2026-02-04 06:04:19.082+00	t
14365	24.9	2026-02-04 06:04:28.116+00	t
14368	24.875	2026-02-04 06:04:37.202+00	t
14371	24.875	2026-02-04 06:04:46.266+00	t
14374	24.4	2026-02-04 06:04:55.303+00	t
14379	24.9	2026-02-04 06:05:10.439+00	t
14382	24.4	2026-02-04 06:05:19.498+00	t
14385	24.9	2026-02-04 06:05:28.583+00	t
14388	24.9	2026-02-04 06:05:37.644+00	t
14391	24.4	2026-02-04 06:05:46.703+00	t
14394	24.9	2026-02-04 06:05:55.789+00	t
14399	24.4	2026-02-04 06:06:10.899+00	t
14402	24.9	2026-02-04 06:06:19.957+00	t
14405	24.9	2026-02-04 06:06:29.044+00	t
14408	24.9	2026-02-04 06:06:38.105+00	t
14411	24.9	2026-02-04 06:06:47.163+00	t
14414	24.9	2026-02-04 06:06:56.224+00	t
14419	24.9	2026-02-04 06:07:11.336+00	t
14422	24.9	2026-02-04 06:07:20.397+00	t
14425	24.9	2026-02-04 06:07:29.484+00	t
14428	24.9	2026-02-04 06:07:38.542+00	t
14431	24.9	2026-02-04 06:07:47.602+00	t
14434	24.925	2026-02-04 06:07:56.666+00	t
14439	24.9	2026-02-04 06:08:11.778+00	t
14442	24.9	2026-02-04 06:08:20.814+00	t
14445	24.9	2026-02-04 06:08:29.877+00	t
14448	24.9	2026-02-04 06:08:38.938+00	t
14451	24.9	2026-02-04 06:08:48.024+00	t
14454	24.4	2026-02-04 06:08:57.106+00	t
14459	24.9	2026-02-04 06:09:12.238+00	t
14462	24.4	2026-02-04 06:09:21.296+00	t
14465	24.425	2026-02-04 06:09:30.405+00	t
14468	24.925	2026-02-04 06:09:39.516+00	t
14471	24.425	2026-02-04 06:09:48.53+00	t
14474	24.925	2026-02-04 06:09:57.592+00	t
14479	24.925	2026-02-04 06:10:12.632+00	t
14482	24.925	2026-02-04 06:10:21.694+00	t
14485	24.425	2026-02-04 06:10:30.804+00	t
14488	24.425	2026-02-04 06:10:39.819+00	t
14491	24.425	2026-02-04 06:10:48.883+00	t
14494	24.425	2026-02-04 06:10:57.897+00	t
14499	24.925	2026-02-04 06:11:13.032+00	t
14502	24.925	2026-02-04 06:11:22.142+00	t
14505	24.925	2026-02-04 06:11:31.252+00	t
14508	24.95	2026-02-04 06:11:40.36+00	t
14511	24.45	2026-02-04 06:11:49.419+00	t
14514	24.45	2026-02-04 06:11:58.525+00	t
14516	24.95	2026-02-04 06:12:04.548+00	t
14519	24.95	2026-02-04 06:12:13.655+00	t
14522	24.45	2026-02-04 06:12:22.715+00	t
14525	24.95	2026-02-04 06:12:31.822+00	t
14528	24.95	2026-02-04 06:12:40.884+00	t
14531	24.95	2026-02-04 06:12:49.942+00	t
14534	24.45	2026-02-04 06:12:59.002+00	t
14536	24.95	2026-02-04 06:13:05.073+00	t
14539	24.45	2026-02-04 06:13:14.134+00	t
14542	24.95	2026-02-04 06:13:23.193+00	t
14545	24.45	2026-02-04 06:13:32.253+00	t
14548	24.95	2026-02-04 06:13:41.36+00	t
14551	24.95	2026-02-04 06:13:50.417+00	t
14554	24.95	2026-02-04 06:13:59.525+00	t
14556	24.95	2026-02-04 06:14:05.597+00	t
14559	24.95	2026-02-04 06:14:14.657+00	t
14562	24.95	2026-02-04 06:14:23.764+00	t
14565	24.95	2026-02-04 06:14:32.823+00	t
14568	24.475	2026-02-04 06:14:41.932+00	t
14571	24.475	2026-02-04 06:14:50.996+00	t
14574	24.95	2026-02-04 06:15:00.01+00	t
14576	24.95	2026-02-04 06:15:06.084+00	t
14579	24.95	2026-02-04 06:15:15.143+00	t
14582	24.975	2026-02-04 06:15:24.205+00	t
14585	24.975	2026-02-04 06:15:33.219+00	t
14588	24.975	2026-02-04 06:15:42.282+00	t
14591	24.975	2026-02-04 06:15:51.297+00	t
14594	24.975	2026-02-04 06:16:00.358+00	t
14596	24.975	2026-02-04 06:16:06.384+00	t
14599	24.975	2026-02-04 06:16:15.398+00	t
14602	24.475	2026-02-04 06:16:24.461+00	t
14605	24.975	2026-02-04 06:16:33.474+00	t
14608	24.475	2026-02-04 06:16:42.537+00	t
14611	24.975	2026-02-04 06:16:51.552+00	t
14614	24.475	2026-02-04 06:17:00.615+00	t
14616	24.475	2026-02-04 06:17:06.64+00	t
14619	24.475	2026-02-04 06:17:15.654+00	t
14622	24.975	2026-02-04 06:17:24.716+00	t
14625	24.975	2026-02-04 06:17:33.73+00	t
14628	24.975	2026-02-04 06:17:42.793+00	t
14631	24.975	2026-02-04 06:17:51.807+00	t
14634	24.475	2026-02-04 06:18:00.87+00	t
14636	24.975	2026-02-04 06:18:06.896+00	t
14639	24.475	2026-02-04 06:18:15.91+00	t
14642	24.975	2026-02-04 06:18:24.973+00	t
14645	24.975	2026-02-04 06:18:33.986+00	t
14648	24.975	2026-02-04 06:18:43.049+00	t
14651	25.0	2026-02-04 06:18:52.064+00	t
14654	25.0	2026-02-04 06:19:01.171+00	t
14656	25.0	2026-02-04 06:19:07.242+00	t
14659	25.0	2026-02-04 06:19:16.302+00	t
14662	25.0	2026-02-04 06:19:25.409+00	t
14665	24.75	2026-02-04 06:19:34.469+00	t
14668	25.0	2026-02-04 06:19:43.576+00	t
14671	25.0	2026-02-04 06:19:52.636+00	t
14674	25.0	2026-02-04 06:20:01.743+00	t
14676	25.0	2026-02-04 06:20:07.814+00	t
14679	24.5	2026-02-04 06:20:16.874+00	t
14682	25.0	2026-02-04 06:20:25.981+00	t
14685	25.025	2026-02-04 06:20:35.041+00	t
14688	24.75	2026-02-04 06:20:44.148+00	t
14269	24.875	2026-02-04 05:59:38.51+00	t
14272	24.875	2026-02-04 05:59:47.548+00	t
14275	24.375	2026-02-04 05:59:56.585+00	t
14277	24.375	2026-02-04 06:00:02.611+00	t
14280	24.375	2026-02-04 06:00:11.696+00	t
14283	24.875	2026-02-04 06:00:20.708+00	t
14286	24.875	2026-02-04 06:00:29.746+00	t
14289	24.875	2026-02-04 06:00:38.809+00	t
14292	24.875	2026-02-04 06:00:47.873+00	t
14295	24.875	2026-02-04 06:00:56.986+00	t
14297	24.375	2026-02-04 06:01:03.014+00	t
14300	24.375	2026-02-04 06:01:12.028+00	t
14303	24.875	2026-02-04 06:01:21.065+00	t
14306	24.875	2026-02-04 06:01:30.128+00	t
14309	24.875	2026-02-04 06:01:39.143+00	t
14312	24.875	2026-02-04 06:01:48.205+00	t
14315	24.875	2026-02-04 06:01:57.242+00	t
14317	24.875	2026-02-04 06:02:03.242+00	t
14320	24.875	2026-02-04 06:02:12.306+00	t
14323	24.875	2026-02-04 06:02:21.322+00	t
14326	24.875	2026-02-04 06:02:30.36+00	t
14329	24.875	2026-02-04 06:02:39.397+00	t
14332	24.4	2026-02-04 06:02:48.434+00	t
14335	24.9	2026-02-04 06:02:57.521+00	t
14337	24.875	2026-02-04 06:03:03.57+00	t
14340	24.875	2026-02-04 06:03:12.608+00	t
14343	24.375	2026-02-04 06:03:21.672+00	t
14346	24.875	2026-02-04 06:03:30.735+00	t
14349	24.875	2026-02-04 06:03:39.774+00	t
14352	24.9	2026-02-04 06:03:48.834+00	t
14355	24.4	2026-02-04 06:03:57.92+00	t
14357	24.9	2026-02-04 06:04:03.994+00	t
14360	24.875	2026-02-04 06:04:13.057+00	t
14363	24.9	2026-02-04 06:04:22.118+00	t
14366	24.9	2026-02-04 06:04:31.154+00	t
14369	24.375	2026-02-04 06:04:40.239+00	t
14372	24.9	2026-02-04 06:04:49.278+00	t
14375	24.9	2026-02-04 06:04:58.34+00	t
14377	24.9	2026-02-04 06:05:04.39+00	t
14380	24.4	2026-02-04 06:05:13.45+00	t
14383	24.9	2026-02-04 06:05:22.535+00	t
14386	24.9	2026-02-04 06:05:31.62+00	t
14389	24.9	2026-02-04 06:05:40.655+00	t
14392	24.9	2026-02-04 06:05:49.741+00	t
14395	24.9	2026-02-04 06:05:58.826+00	t
14397	24.9	2026-02-04 06:06:04.85+00	t
14400	24.9	2026-02-04 06:06:13.909+00	t
14403	24.9	2026-02-04 06:06:22.994+00	t
14406	24.9	2026-02-04 06:06:32.081+00	t
14409	24.9	2026-02-04 06:06:41.115+00	t
14412	24.9	2026-02-04 06:06:50.2+00	t
14415	24.9	2026-02-04 06:06:59.262+00	t
14417	24.9	2026-02-04 06:07:05.312+00	t
14420	24.9	2026-02-04 06:07:14.347+00	t
14423	24.9	2026-02-04 06:07:23.435+00	t
14426	24.9	2026-02-04 06:07:32.494+00	t
14429	24.9	2026-02-04 06:07:41.579+00	t
14432	24.925	2026-02-04 06:07:50.64+00	t
14435	24.925	2026-02-04 06:07:59.704+00	t
14437	24.9	2026-02-04 06:08:05.703+00	t
14440	24.9	2026-02-04 06:08:14.765+00	t
14443	24.9	2026-02-04 06:08:23.853+00	t
14446	24.4	2026-02-04 06:08:32.888+00	t
14449	24.9	2026-02-04 06:08:41.975+00	t
14452	24.4	2026-02-04 06:08:51.033+00	t
14455	24.4	2026-02-04 06:09:00.093+00	t
14457	24.9	2026-02-04 06:09:06.168+00	t
14460	24.9	2026-02-04 06:09:15.273+00	t
14463	24.4	2026-02-04 06:09:24.333+00	t
14466	24.425	2026-02-04 06:09:33.441+00	t
14469	24.925	2026-02-04 06:09:42.504+00	t
14472	24.925	2026-02-04 06:09:51.567+00	t
14475	24.425	2026-02-04 06:10:00.581+00	t
14477	24.925	2026-02-04 06:10:06.607+00	t
14480	24.425	2026-02-04 06:10:15.67+00	t
14483	24.925	2026-02-04 06:10:24.731+00	t
14486	24.925	2026-02-04 06:10:33.793+00	t
14489	24.425	2026-02-04 06:10:42.855+00	t
14492	24.425	2026-02-04 06:10:51.87+00	t
14495	24.925	2026-02-04 06:11:00.933+00	t
14497	24.425	2026-02-04 06:11:06.959+00	t
14500	24.925	2026-02-04 06:11:16.068+00	t
14503	24.925	2026-02-04 06:11:25.179+00	t
14506	24.925	2026-02-04 06:11:34.287+00	t
14509	24.45	2026-02-04 06:11:43.396+00	t
14512	24.925	2026-02-04 06:11:52.454+00	t
14515	24.95	2026-02-04 06:12:01.512+00	t
14517	24.95	2026-02-04 06:12:07.584+00	t
14520	24.95	2026-02-04 06:12:16.642+00	t
14523	24.45	2026-02-04 06:12:25.751+00	t
14526	24.95	2026-02-04 06:12:34.809+00	t
14529	24.95	2026-02-04 06:12:43.87+00	t
14532	24.45	2026-02-04 06:12:52.929+00	t
14535	24.45	2026-02-04 06:13:02.038+00	t
14537	24.95	2026-02-04 06:13:08.109+00	t
14540	24.95	2026-02-04 06:13:17.171+00	t
14543	24.95	2026-02-04 06:13:26.228+00	t
14546	24.95	2026-02-04 06:13:35.288+00	t
14549	24.45	2026-02-04 06:13:44.395+00	t
14552	24.95	2026-02-04 06:13:53.454+00	t
14555	24.95	2026-02-04 06:14:02.561+00	t
14557	24.95	2026-02-04 06:14:08.583+00	t
14560	24.45	2026-02-04 06:14:17.692+00	t
14563	24.95	2026-02-04 06:14:26.799+00	t
14566	24.95	2026-02-04 06:14:35.859+00	t
14569	24.975	2026-02-04 06:14:44.97+00	t
14572	24.975	2026-02-04 06:14:53.984+00	t
14575	24.95	2026-02-04 06:15:03.047+00	t
14577	24.95	2026-02-04 06:15:09.069+00	t
14580	24.475	2026-02-04 06:15:18.179+00	t
14583	24.475	2026-02-04 06:15:27.193+00	t
14586	24.975	2026-02-04 06:15:36.255+00	t
14589	24.975	2026-02-04 06:15:45.27+00	t
14592	24.475	2026-02-04 06:15:54.332+00	t
14595	24.975	2026-02-04 06:16:03.347+00	t
14597	24.975	2026-02-04 06:16:09.372+00	t
14600	24.975	2026-02-04 06:16:18.435+00	t
14603	24.475	2026-02-04 06:16:27.449+00	t
14606	24.475	2026-02-04 06:16:36.512+00	t
14609	24.975	2026-02-04 06:16:45.526+00	t
14612	24.975	2026-02-04 06:16:54.589+00	t
14615	24.475	2026-02-04 06:17:03.602+00	t
14617	24.475	2026-02-04 06:17:09.628+00	t
14620	24.975	2026-02-04 06:17:18.692+00	t
14623	24.975	2026-02-04 06:17:27.705+00	t
14626	24.975	2026-02-04 06:17:36.768+00	t
14629	24.975	2026-02-04 06:17:45.782+00	t
14632	24.975	2026-02-04 06:17:54.844+00	t
14635	24.475	2026-02-04 06:18:03.858+00	t
14637	24.475	2026-02-04 06:18:09.884+00	t
14640	24.975	2026-02-04 06:18:18.947+00	t
14643	24.975	2026-02-04 06:18:27.962+00	t
14646	24.475	2026-02-04 06:18:37.024+00	t
14649	24.975	2026-02-04 06:18:46.038+00	t
14652	25.0	2026-02-04 06:18:55.1+00	t
14655	25.0	2026-02-04 06:19:04.207+00	t
14657	25.0	2026-02-04 06:19:10.229+00	t
14660	24.5	2026-02-04 06:19:19.338+00	t
14663	25.0	2026-02-04 06:19:28.396+00	t
14666	25.0	2026-02-04 06:19:37.505+00	t
14669	25.0	2026-02-04 06:19:46.612+00	t
14672	25.0	2026-02-04 06:19:55.671+00	t
14675	25.0	2026-02-04 06:20:04.778+00	t
14677	24.5	2026-02-04 06:20:10.801+00	t
14680	25.0	2026-02-04 06:20:19.909+00	t
14683	24.75	2026-02-04 06:20:28.968+00	t
14686	25.025	2026-02-04 06:20:38.077+00	t
14689	24.75	2026-02-04 06:20:47.183+00	t
14692	25.0	2026-02-04 06:20:56.243+00	t
14695	25.025	2026-02-04 06:21:05.352+00	t
14697	25.025	2026-02-04 06:21:11.379+00	t
14700	25.0	2026-02-04 06:21:20.39+00	t
14703	25.0	2026-02-04 06:21:29.449+00	t
14706	25.025	2026-02-04 06:21:38.559+00	t
14709	25.025	2026-02-04 06:21:47.619+00	t
14712	25.025	2026-02-04 06:21:56.728+00	t
14715	25.025	2026-02-04 06:22:05.84+00	t
14717	25.025	2026-02-04 06:22:11.865+00	t
14720	25.025	2026-02-04 06:22:20.927+00	t
14723	24.5	2026-02-04 06:22:29.985+00	t
14726	25.025	2026-02-04 06:22:39.093+00	t
14729	25.025	2026-02-04 06:22:48.204+00	t
14732	25.0	2026-02-04 06:22:57.268+00	t
14735	24.775	2026-02-04 06:23:06.379+00	t
14737	25.025	2026-02-04 06:23:12.452+00	t
14740	25.025	2026-02-04 06:23:21.517+00	t
14743	25.025	2026-02-04 06:23:30.53+00	t
14746	24.775	2026-02-04 06:23:39.593+00	t
14749	24.775	2026-02-04 06:23:48.654+00	t
14752	25.025	2026-02-04 06:23:57.716+00	t
14755	24.775	2026-02-04 06:24:06.779+00	t
14757	25.025	2026-02-04 06:24:12.804+00	t
14760	25.025	2026-02-04 06:24:21.865+00	t
14763	24.775	2026-02-04 06:24:30.924+00	t
14766	25.025	2026-02-04 06:24:39.982+00	t
14769	25.025	2026-02-04 06:24:49.045+00	t
14772	25.025	2026-02-04 06:24:58.056+00	t
14775	25.025	2026-02-04 06:25:07.164+00	t
14777	25.025	2026-02-04 06:25:13.236+00	t
14780	25.025	2026-02-04 06:25:22.249+00	t
14783	24.775	2026-02-04 06:25:31.359+00	t
14786	25.025	2026-02-04 06:25:40.42+00	t
14789	24.775	2026-02-04 06:25:49.527+00	t
14792	25.025	2026-02-04 06:25:58.54+00	t
14795	25.025	2026-02-04 06:26:07.65+00	t
14797	25.025	2026-02-04 06:26:13.676+00	t
14800	25.3	2026-02-04 06:26:22.69+00	t
14803	25.05	2026-02-04 06:26:31.753+00	t
14806	25.025	2026-02-04 06:26:40.765+00	t
14809	25.05	2026-02-04 06:26:49.874+00	t
14812	25.05	2026-02-04 06:26:58.936+00	t
14815	25.05	2026-02-04 06:27:08.046+00	t
14817	25.3	2026-02-04 06:27:14.118+00	t
14820	24.8	2026-02-04 06:27:23.179+00	t
14823	24.8	2026-02-04 06:27:32.288+00	t
14826	24.8	2026-02-04 06:27:41.3+00	t
14829	24.8	2026-02-04 06:27:50.362+00	t
14832	24.8	2026-02-04 06:27:59.376+00	t
14835	25.05	2026-02-04 06:28:08.439+00	t
14837	25.05	2026-02-04 06:28:14.465+00	t
14840	25.3	2026-02-04 06:28:23.48+00	t
14843	25.3	2026-02-04 06:28:32.543+00	t
14846	25.05	2026-02-04 06:28:41.556+00	t
14849	25.05	2026-02-04 06:28:50.666+00	t
14852	25.3	2026-02-04 06:28:59.73+00	t
14855	25.3	2026-02-04 06:29:08.744+00	t
14857	25.3	2026-02-04 06:29:14.769+00	t
14860	24.8	2026-02-04 06:29:23.832+00	t
14863	25.3	2026-02-04 06:29:32.846+00	t
14866	25.3	2026-02-04 06:29:41.908+00	t
14869	25.3	2026-02-04 06:29:50.922+00	t
14872	24.8	2026-02-04 06:29:59.985+00	t
14875	25.3	2026-02-04 06:30:08.999+00	t
14877	25.05	2026-02-04 06:30:15.025+00	t
14880	25.3	2026-02-04 06:30:24.088+00	t
14883	25.05	2026-02-04 06:30:33.102+00	t
14886	25.05	2026-02-04 06:30:42.165+00	t
14889	25.05	2026-02-04 06:30:51.179+00	t
14892	25.3	2026-02-04 06:31:00.242+00	t
14895	25.05	2026-02-04 06:31:09.255+00	t
14897	25.05	2026-02-04 06:31:15.282+00	t
14900	25.025	2026-02-04 06:31:24.345+00	t
14903	25.025	2026-02-04 06:31:33.404+00	t
14906	25.05	2026-02-04 06:31:42.464+00	t
14909	25.05	2026-02-04 06:31:51.577+00	t
14912	25.05	2026-02-04 06:32:00.641+00	t
14915	24.8	2026-02-04 06:32:09.655+00	t
14917	25.05	2026-02-04 06:32:15.681+00	t
14920	25.05	2026-02-04 06:32:24.744+00	t
14923	25.05	2026-02-04 06:32:33.758+00	t
14926	25.05	2026-02-04 06:32:42.868+00	t
14929	25.05	2026-02-04 06:32:51.931+00	t
14932	25.025	2026-02-04 06:33:00.994+00	t
14935	25.025	2026-02-04 06:33:10.008+00	t
14937	25.025	2026-02-04 06:33:16.034+00	t
14940	25.05	2026-02-04 06:33:25.094+00	t
14943	25.05	2026-02-04 06:33:34.204+00	t
14946	25.05	2026-02-04 06:33:43.218+00	t
14949	25.05	2026-02-04 06:33:52.281+00	t
14952	25.05	2026-02-04 06:34:01.343+00	t
14955	25.05	2026-02-04 06:34:10.453+00	t
14957	25.05	2026-02-04 06:34:16.478+00	t
14960	25.05	2026-02-04 06:34:25.54+00	t
14963	25.05	2026-02-04 06:34:34.555+00	t
14966	25.025	2026-02-04 06:34:43.663+00	t
14969	24.775	2026-02-04 06:34:52.723+00	t
14972	25.05	2026-02-04 06:35:01.832+00	t
14975	25.05	2026-02-04 06:35:10.846+00	t
14977	25.275	2026-02-04 06:35:16.872+00	t
14980	25.275	2026-02-04 06:35:25.935+00	t
14983	25.025	2026-02-04 06:35:34.949+00	t
14986	25.275	2026-02-04 06:35:44.009+00	t
14989	25.025	2026-02-04 06:35:53.116+00	t
14992	25.025	2026-02-04 06:36:02.176+00	t
14995	25.05	2026-02-04 06:36:11.287+00	t
14997	25.025	2026-02-04 06:36:17.314+00	t
15000	25.025	2026-02-04 06:36:26.328+00	t
15003	25.025	2026-02-04 06:36:35.39+00	t
15006	25.025	2026-02-04 06:36:44.404+00	t
15009	25.05	2026-02-04 06:36:53.467+00	t
15012	24.8	2026-02-04 06:37:02.481+00	t
15015	24.775	2026-02-04 06:37:11.542+00	t
15017	25.025	2026-02-04 06:37:17.565+00	t
15020	25.05	2026-02-04 06:37:26.624+00	t
15023	25.05	2026-02-04 06:37:35.685+00	t
15026	25.025	2026-02-04 06:37:44.748+00	t
15029	25.025	2026-02-04 06:37:53.809+00	t
15032	25.025	2026-02-04 06:38:02.868+00	t
15035	25.025	2026-02-04 06:38:11.931+00	t
15037	25.025	2026-02-04 06:38:17.957+00	t
15040	25.025	2026-02-04 06:38:27.018+00	t
15043	25.05	2026-02-04 06:38:36.103+00	t
14681	25.0	2026-02-04 06:20:22.945+00	t
14684	25.025	2026-02-04 06:20:32.005+00	t
14687	25.0	2026-02-04 06:20:41.112+00	t
14690	25.0	2026-02-04 06:20:50.17+00	t
14693	25.0	2026-02-04 06:20:59.279+00	t
14698	24.775	2026-02-04 06:21:14.366+00	t
14701	25.0	2026-02-04 06:21:23.427+00	t
14704	24.75	2026-02-04 06:21:32.486+00	t
14707	25.025	2026-02-04 06:21:41.546+00	t
14710	24.775	2026-02-04 06:21:50.655+00	t
14713	25.025	2026-02-04 06:21:59.765+00	t
14716	25.025	2026-02-04 06:22:08.828+00	t
14718	25.025	2026-02-04 06:22:14.854+00	t
14721	25.025	2026-02-04 06:22:23.913+00	t
14724	25.0	2026-02-04 06:22:33.021+00	t
14727	25.0	2026-02-04 06:22:42.131+00	t
14730	25.025	2026-02-04 06:22:51.242+00	t
14733	24.775	2026-02-04 06:23:00.306+00	t
14738	25.025	2026-02-04 06:23:15.49+00	t
14741	25.025	2026-02-04 06:23:24.505+00	t
14744	25.025	2026-02-04 06:23:33.567+00	t
14747	24.775	2026-02-04 06:23:42.582+00	t
14750	25.025	2026-02-04 06:23:51.643+00	t
14753	25.025	2026-02-04 06:24:00.752+00	t
14758	24.775	2026-02-04 06:24:15.842+00	t
14761	25.025	2026-02-04 06:24:24.901+00	t
14764	25.025	2026-02-04 06:24:33.959+00	t
14767	25.025	2026-02-04 06:24:43.019+00	t
14770	25.025	2026-02-04 06:24:52.033+00	t
14773	25.025	2026-02-04 06:25:01.093+00	t
14778	25.025	2026-02-04 06:25:16.224+00	t
14781	25.025	2026-02-04 06:25:25.286+00	t
14784	25.025	2026-02-04 06:25:34.397+00	t
14787	24.775	2026-02-04 06:25:43.456+00	t
14790	24.775	2026-02-04 06:25:52.514+00	t
14793	25.025	2026-02-04 06:26:01.576+00	t
14798	24.8	2026-02-04 06:26:16.664+00	t
14801	24.8	2026-02-04 06:26:25.727+00	t
14804	25.05	2026-02-04 06:26:34.742+00	t
14807	25.05	2026-02-04 06:26:43.802+00	t
14810	25.05	2026-02-04 06:26:52.91+00	t
14813	25.3	2026-02-04 06:27:01.973+00	t
14818	25.05	2026-02-04 06:27:17.156+00	t
14821	24.8	2026-02-04 06:27:26.214+00	t
14824	25.3	2026-02-04 06:27:35.275+00	t
14827	24.8	2026-02-04 06:27:44.337+00	t
14830	24.8	2026-02-04 06:27:53.351+00	t
14833	25.05	2026-02-04 06:28:02.414+00	t
14838	25.05	2026-02-04 06:28:17.454+00	t
14841	25.05	2026-02-04 06:28:26.518+00	t
14844	25.3	2026-02-04 06:28:35.532+00	t
14847	25.3	2026-02-04 06:28:44.592+00	t
14850	25.05	2026-02-04 06:28:53.703+00	t
14853	25.3	2026-02-04 06:29:02.718+00	t
14858	25.05	2026-02-04 06:29:17.806+00	t
14861	25.3	2026-02-04 06:29:26.821+00	t
14864	25.3	2026-02-04 06:29:35.883+00	t
14867	25.05	2026-02-04 06:29:44.897+00	t
14870	25.05	2026-02-04 06:29:53.96+00	t
14873	25.3	2026-02-04 06:30:02.974+00	t
14878	25.05	2026-02-04 06:30:18.062+00	t
14881	25.3	2026-02-04 06:30:27.077+00	t
14884	25.05	2026-02-04 06:30:36.139+00	t
14887	25.05	2026-02-04 06:30:45.153+00	t
14890	24.8	2026-02-04 06:30:54.216+00	t
14893	25.3	2026-02-04 06:31:03.23+00	t
14898	25.05	2026-02-04 06:31:18.318+00	t
14901	25.025	2026-02-04 06:31:27.332+00	t
14904	25.05	2026-02-04 06:31:36.44+00	t
14907	25.05	2026-02-04 06:31:45.502+00	t
14910	25.05	2026-02-04 06:31:54.615+00	t
14913	24.8	2026-02-04 06:32:03.629+00	t
14918	25.05	2026-02-04 06:32:18.719+00	t
14921	24.8	2026-02-04 06:32:27.733+00	t
14924	25.05	2026-02-04 06:32:36.794+00	t
14927	25.05	2026-02-04 06:32:45.905+00	t
14930	25.05	2026-02-04 06:32:54.969+00	t
14933	25.025	2026-02-04 06:33:03.983+00	t
14938	25.025	2026-02-04 06:33:19.071+00	t
14941	25.05	2026-02-04 06:33:28.129+00	t
14944	25.05	2026-02-04 06:33:37.192+00	t
14947	25.05	2026-02-04 06:33:46.256+00	t
14950	25.05	2026-02-04 06:33:55.27+00	t
14953	25.05	2026-02-04 06:34:04.38+00	t
14958	24.8	2026-02-04 06:34:19.515+00	t
14961	25.05	2026-02-04 06:34:28.529+00	t
14964	25.05	2026-02-04 06:34:37.592+00	t
14967	25.025	2026-02-04 06:34:46.65+00	t
14970	25.025	2026-02-04 06:34:55.761+00	t
14973	25.05	2026-02-04 06:35:04.821+00	t
14978	25.025	2026-02-04 06:35:19.909+00	t
14981	25.275	2026-02-04 06:35:28.923+00	t
14984	25.025	2026-02-04 06:35:37.985+00	t
14987	25.025	2026-02-04 06:35:47.044+00	t
14990	25.025	2026-02-04 06:35:56.102+00	t
14993	25.025	2026-02-04 06:36:05.213+00	t
14998	25.025	2026-02-04 06:36:20.301+00	t
15001	25.025	2026-02-04 06:36:29.364+00	t
15004	25.025	2026-02-04 06:36:38.378+00	t
15007	25.025	2026-02-04 06:36:47.441+00	t
15010	24.8	2026-02-04 06:36:56.456+00	t
15013	25.025	2026-02-04 06:37:05.519+00	t
15018	24.8	2026-02-04 06:37:20.602+00	t
15021	25.05	2026-02-04 06:37:29.659+00	t
15024	25.025	2026-02-04 06:37:38.722+00	t
15027	25.025	2026-02-04 06:37:47.736+00	t
15030	24.8	2026-02-04 06:37:56.795+00	t
15033	24.775	2026-02-04 06:38:05.905+00	t
15038	24.775	2026-02-04 06:38:20.994+00	t
15041	25.025	2026-02-04 06:38:30.03+00	t
15044	25.025	2026-02-04 06:38:39.089+00	t
15047	25.05	2026-02-04 06:38:48.199+00	t
15050	25.05	2026-02-04 06:38:57.263+00	t
15052	25.05	2026-02-04 06:39:03.288+00	t
15056	24.8	2026-02-04 06:39:15.341+00	t
15057	24.775	2026-02-04 06:39:18.33+00	t
15064	25.025	2026-02-04 06:39:39.444+00	t
15069	24.8	2026-02-04 06:39:54.484+00	t
15074	25.05	2026-02-04 06:40:09.619+00	t
15078	24.8	2026-02-04 06:40:21.72+00	t
15083	25.05	2026-02-04 06:40:36.76+00	t
15088	25.05	2026-02-04 06:40:51.848+00	t
15093	25.05	2026-02-04 06:41:07.032+00	t
15097	25.05	2026-02-04 06:41:19.084+00	t
15102	25.05	2026-02-04 06:41:34.125+00	t
15107	24.8	2026-02-04 06:41:49.213+00	t
15112	25.3	2026-02-04 06:42:04.253+00	t
15116	24.8	2026-02-04 06:42:16.304+00	t
15121	25.05	2026-02-04 06:42:31.393+00	t
15126	25.3	2026-02-04 06:42:46.432+00	t
15131	25.3	2026-02-04 06:43:01.521+00	t
15135	25.3	2026-02-04 06:43:13.571+00	t
15140	25.05	2026-02-04 06:43:28.612+00	t
15145	25.05	2026-02-04 06:43:43.7+00	t
15150	25.3	2026-02-04 06:43:58.741+00	t
15159	25.3	2026-02-04 06:44:25.88+00	t
14691	25.0	2026-02-04 06:20:53.208+00	t
14694	25.0	2026-02-04 06:21:02.315+00	t
14696	25.025	2026-02-04 06:21:08.341+00	t
14699	25.0	2026-02-04 06:21:17.404+00	t
14702	25.0	2026-02-04 06:21:26.463+00	t
14705	25.025	2026-02-04 06:21:35.521+00	t
14708	25.025	2026-02-04 06:21:44.583+00	t
14711	25.025	2026-02-04 06:21:53.691+00	t
14714	25.025	2026-02-04 06:22:02.801+00	t
14719	25.025	2026-02-04 06:22:17.89+00	t
14722	25.025	2026-02-04 06:22:26.949+00	t
14725	24.75	2026-02-04 06:22:36.056+00	t
14728	25.025	2026-02-04 06:22:45.166+00	t
14731	25.025	2026-02-04 06:22:54.28+00	t
14734	24.775	2026-02-04 06:23:03.342+00	t
14736	25.025	2026-02-04 06:23:09.416+00	t
14739	25.025	2026-02-04 06:23:18.479+00	t
14742	25.025	2026-02-04 06:23:27.542+00	t
14745	25.025	2026-02-04 06:23:36.555+00	t
14748	25.025	2026-02-04 06:23:45.618+00	t
14751	24.775	2026-02-04 06:23:54.679+00	t
14754	25.025	2026-02-04 06:24:03.79+00	t
14756	24.775	2026-02-04 06:24:09.816+00	t
14759	24.775	2026-02-04 06:24:18.828+00	t
14762	25.025	2026-02-04 06:24:27.887+00	t
14765	25.025	2026-02-04 06:24:36.995+00	t
14768	24.775	2026-02-04 06:24:46.007+00	t
14771	25.025	2026-02-04 06:24:55.07+00	t
14774	24.775	2026-02-04 06:25:04.128+00	t
14776	24.775	2026-02-04 06:25:10.2+00	t
14779	25.025	2026-02-04 06:25:19.262+00	t
14782	25.025	2026-02-04 06:25:28.323+00	t
14785	24.775	2026-02-04 06:25:37.384+00	t
14788	25.025	2026-02-04 06:25:46.491+00	t
14791	25.025	2026-02-04 06:25:55.551+00	t
14794	24.775	2026-02-04 06:26:04.612+00	t
14796	25.025	2026-02-04 06:26:10.639+00	t
14799	24.8	2026-02-04 06:26:19.701+00	t
14802	25.05	2026-02-04 06:26:28.715+00	t
14805	25.05	2026-02-04 06:26:37.778+00	t
14808	25.05	2026-02-04 06:26:46.838+00	t
14811	25.05	2026-02-04 06:26:55.947+00	t
14814	25.05	2026-02-04 06:27:05.01+00	t
14816	25.05	2026-02-04 06:27:11.082+00	t
14819	25.05	2026-02-04 06:27:20.142+00	t
14822	25.3	2026-02-04 06:27:29.25+00	t
14825	25.05	2026-02-04 06:27:38.312+00	t
14828	25.3	2026-02-04 06:27:47.326+00	t
14831	25.05	2026-02-04 06:27:56.389+00	t
14834	24.8	2026-02-04 06:28:05.403+00	t
14836	25.3	2026-02-04 06:28:11.428+00	t
14839	24.8	2026-02-04 06:28:20.492+00	t
14842	24.8	2026-02-04 06:28:29.505+00	t
14845	24.8	2026-02-04 06:28:38.569+00	t
14848	25.05	2026-02-04 06:28:47.629+00	t
14851	25.3	2026-02-04 06:28:56.692+00	t
14854	25.3	2026-02-04 06:29:05.756+00	t
14856	25.05	2026-02-04 06:29:11.781+00	t
14859	25.05	2026-02-04 06:29:20.794+00	t
14862	25.3	2026-02-04 06:29:29.857+00	t
14865	25.3	2026-02-04 06:29:38.872+00	t
14868	24.8	2026-02-04 06:29:47.935+00	t
14871	25.05	2026-02-04 06:29:56.949+00	t
14874	25.05	2026-02-04 06:30:06.011+00	t
14876	24.8	2026-02-04 06:30:12.036+00	t
14879	24.8	2026-02-04 06:30:21.05+00	t
14882	25.05	2026-02-04 06:30:30.113+00	t
14885	25.05	2026-02-04 06:30:39.127+00	t
14888	25.05	2026-02-04 06:30:48.19+00	t
14891	24.8	2026-02-04 06:30:57.204+00	t
14894	24.8	2026-02-04 06:31:06.267+00	t
14896	25.05	2026-02-04 06:31:12.293+00	t
14899	25.05	2026-02-04 06:31:21.307+00	t
14902	25.05	2026-02-04 06:31:30.369+00	t
14905	24.8	2026-02-04 06:31:39.426+00	t
14908	24.8	2026-02-04 06:31:48.539+00	t
14911	25.05	2026-02-04 06:31:57.604+00	t
14914	24.8	2026-02-04 06:32:06.667+00	t
14916	25.05	2026-02-04 06:32:12.693+00	t
14919	24.8	2026-02-04 06:32:21.707+00	t
14922	25.05	2026-02-04 06:32:30.769+00	t
14925	25.05	2026-02-04 06:32:39.831+00	t
14928	25.05	2026-02-04 06:32:48.942+00	t
14931	25.025	2026-02-04 06:32:57.957+00	t
14934	25.275	2026-02-04 06:33:07.02+00	t
14936	25.275	2026-02-04 06:33:13.045+00	t
14939	25.05	2026-02-04 06:33:22.057+00	t
14942	24.8	2026-02-04 06:33:31.166+00	t
14945	25.05	2026-02-04 06:33:40.231+00	t
14948	25.05	2026-02-04 06:33:49.245+00	t
14951	25.05	2026-02-04 06:33:58.307+00	t
14954	24.8	2026-02-04 06:34:07.417+00	t
14956	25.05	2026-02-04 06:34:13.49+00	t
14959	25.05	2026-02-04 06:34:22.504+00	t
14962	24.8	2026-02-04 06:34:31.568+00	t
14965	25.025	2026-02-04 06:34:40.627+00	t
14968	24.775	2026-02-04 06:34:49.687+00	t
14971	25.025	2026-02-04 06:34:58.797+00	t
14974	25.3	2026-02-04 06:35:07.858+00	t
14976	25.05	2026-02-04 06:35:13.884+00	t
14979	25.025	2026-02-04 06:35:22.898+00	t
14982	24.775	2026-02-04 06:35:31.96+00	t
14985	25.025	2026-02-04 06:35:40.972+00	t
14988	25.025	2026-02-04 06:35:50.08+00	t
14991	25.025	2026-02-04 06:35:59.14+00	t
14994	25.025	2026-02-04 06:36:08.249+00	t
14996	24.8	2026-02-04 06:36:14.275+00	t
14999	25.025	2026-02-04 06:36:23.339+00	t
15002	25.025	2026-02-04 06:36:32.353+00	t
15005	25.025	2026-02-04 06:36:41.416+00	t
15008	24.8	2026-02-04 06:36:50.43+00	t
15011	24.8	2026-02-04 06:36:59.492+00	t
15014	25.025	2026-02-04 06:37:08.504+00	t
15016	25.025	2026-02-04 06:37:14.528+00	t
15019	25.05	2026-02-04 06:37:23.587+00	t
15022	24.8	2026-02-04 06:37:32.696+00	t
15025	25.025	2026-02-04 06:37:41.71+00	t
15028	24.775	2026-02-04 06:37:50.773+00	t
15031	25.05	2026-02-04 06:37:59.832+00	t
15034	24.775	2026-02-04 06:38:08.943+00	t
15036	25.025	2026-02-04 06:38:14.969+00	t
15039	25.025	2026-02-04 06:38:23.981+00	t
15042	25.05	2026-02-04 06:38:33.066+00	t
15045	25.05	2026-02-04 06:38:42.126+00	t
15048	24.8	2026-02-04 06:38:51.237+00	t
15051	25.05	2026-02-04 06:39:00.251+00	t
15053	25.05	2026-02-04 06:39:06.277+00	t
15065	24.8	2026-02-04 06:39:42.433+00	t
15070	25.05	2026-02-04 06:39:57.521+00	t
15075	25.025	2026-02-04 06:40:12.656+00	t
15079	25.3	2026-02-04 06:40:24.708+00	t
15084	25.05	2026-02-04 06:40:39.797+00	t
15089	25.3	2026-02-04 06:40:54.885+00	t
15094	24.8	2026-02-04 06:41:10.021+00	t
15098	25.05	2026-02-04 06:41:22.073+00	t
15103	24.8	2026-02-04 06:41:37.162+00	t
15046	25.3	2026-02-04 06:38:45.163+00	t
15049	25.05	2026-02-04 06:38:54.226+00	t
15054	25.275	2026-02-04 06:39:09.315+00	t
15055	25.05	2026-02-04 06:39:12.303+00	t
15058	25.3	2026-02-04 06:39:21.366+00	t
15059	25.05	2026-02-04 06:39:24.355+00	t
15060	25.3	2026-02-04 06:39:27.392+00	t
15061	25.025	2026-02-04 06:39:30.38+00	t
15062	25.05	2026-02-04 06:39:33.418+00	t
15063	24.8	2026-02-04 06:39:36.406+00	t
15066	25.05	2026-02-04 06:39:45.47+00	t
15067	25.05	2026-02-04 06:39:48.458+00	t
15068	24.8	2026-02-04 06:39:51.495+00	t
15071	25.05	2026-02-04 06:40:00.509+00	t
15072	25.05	2026-02-04 06:40:03.546+00	t
15073	25.05	2026-02-04 06:40:06.583+00	t
15076	25.05	2026-02-04 06:40:15.694+00	t
15077	25.05	2026-02-04 06:40:18.682+00	t
15080	25.05	2026-02-04 06:40:27.745+00	t
15081	25.05	2026-02-04 06:40:30.734+00	t
15082	25.05	2026-02-04 06:40:33.773+00	t
15085	25.05	2026-02-04 06:40:42.786+00	t
15086	25.05	2026-02-04 06:40:45.823+00	t
15087	25.05	2026-02-04 06:40:48.811+00	t
15090	25.05	2026-02-04 06:40:57.922+00	t
15091	25.05	2026-02-04 06:41:00.958+00	t
15092	25.05	2026-02-04 06:41:03.995+00	t
15095	25.05	2026-02-04 06:41:13.059+00	t
15096	25.05	2026-02-04 06:41:16.047+00	t
15099	25.05	2026-02-04 06:41:25.111+00	t
15100	25.3	2026-02-04 06:41:28.099+00	t
15101	24.8	2026-02-04 06:41:31.136+00	t
15104	25.05	2026-02-04 06:41:40.15+00	t
15105	25.05	2026-02-04 06:41:43.188+00	t
15106	24.8	2026-02-04 06:41:46.176+00	t
15109	24.8	2026-02-04 06:41:55.238+00	t
15110	25.05	2026-02-04 06:41:58.227+00	t
15111	25.05	2026-02-04 06:42:01.265+00	t
15114	24.8	2026-02-04 06:42:10.278+00	t
15115	24.8	2026-02-04 06:42:13.316+00	t
15118	24.8	2026-02-04 06:42:22.33+00	t
15119	24.8	2026-02-04 06:42:25.366+00	t
15120	24.8	2026-02-04 06:42:28.355+00	t
15123	25.3	2026-02-04 06:42:37.418+00	t
15124	25.3	2026-02-04 06:42:40.407+00	t
15125	24.8	2026-02-04 06:42:43.443+00	t
15128	25.3	2026-02-04 06:42:52.458+00	t
15129	25.3	2026-02-04 06:42:55.495+00	t
15130	25.3	2026-02-04 06:42:58.483+00	t
15133	25.3	2026-02-04 06:43:07.546+00	t
15134	25.3	2026-02-04 06:43:10.535+00	t
15137	25.05	2026-02-04 06:43:19.597+00	t
15138	25.05	2026-02-04 06:43:22.585+00	t
15139	25.05	2026-02-04 06:43:25.623+00	t
15142	25.3	2026-02-04 06:43:34.638+00	t
15143	25.05	2026-02-04 06:43:37.675+00	t
15144	25.05	2026-02-04 06:43:40.664+00	t
15147	25.05	2026-02-04 06:43:49.727+00	t
15148	25.3	2026-02-04 06:43:52.715+00	t
15149	25.3	2026-02-04 06:43:55.752+00	t
15152	25.3	2026-02-04 06:44:04.766+00	t
15153	25.05	2026-02-04 06:44:07.803+00	t
15154	25.3	2026-02-04 06:44:10.791+00	t
15156	24.8	2026-02-04 06:44:16.817+00	t
15157	25.3	2026-02-04 06:44:19.854+00	t
15158	25.05	2026-02-04 06:44:22.842+00	t
15161	25.05	2026-02-04 06:44:31.909+00	t
15162	25.05	2026-02-04 06:44:34.894+00	t
15163	24.8	2026-02-04 06:44:37.933+00	t
15166	25.3	2026-02-04 06:44:46.947+00	t
15167	25.3	2026-02-04 06:44:49.983+00	t
15168	25.05	2026-02-04 06:44:52.972+00	t
15171	24.8	2026-02-04 06:45:02.034+00	t
15172	25.05	2026-02-04 06:45:05.023+00	t
15173	24.8	2026-02-04 06:45:08.06+00	t
15175	25.3	2026-02-04 06:45:14.086+00	t
15176	25.075	2026-02-04 06:45:17.075+00	t
15177	24.825	2026-02-04 06:45:20.111+00	t
15180	25.05	2026-02-04 06:45:29.125+00	t
15181	25.3	2026-02-04 06:45:32.163+00	t
15182	25.3	2026-02-04 06:45:35.152+00	t
15185	25.05	2026-02-04 06:45:44.214+00	t
15186	25.3	2026-02-04 06:45:47.202+00	t
15187	25.05	2026-02-04 06:45:50.239+00	t
15190	25.3	2026-02-04 06:45:59.253+00	t
15191	25.325	2026-02-04 06:46:02.291+00	t
15192	25.325	2026-02-04 06:46:05.28+00	t
15195	24.825	2026-02-04 06:46:14.342+00	t
15196	25.325	2026-02-04 06:46:17.33+00	t
15199	25.325	2026-02-04 06:46:26.393+00	t
15200	25.075	2026-02-04 06:46:29.382+00	t
15201	25.325	2026-02-04 06:46:32.419+00	t
15204	25.325	2026-02-04 06:46:41.433+00	t
15205	25.075	2026-02-04 06:46:44.47+00	t
15206	25.075	2026-02-04 06:46:47.458+00	t
15209	25.075	2026-02-04 06:46:56.521+00	t
15210	25.325	2026-02-04 06:46:59.51+00	t
15211	25.325	2026-02-04 06:47:02.547+00	t
15214	25.075	2026-02-04 06:47:11.561+00	t
15215	24.825	2026-02-04 06:47:14.598+00	t
15218	25.325	2026-02-04 06:47:23.612+00	t
15219	25.325	2026-02-04 06:47:26.649+00	t
15220	24.825	2026-02-04 06:47:29.638+00	t
15223	24.825	2026-02-04 06:47:38.701+00	t
15224	25.325	2026-02-04 06:47:41.689+00	t
15225	25.325	2026-02-04 06:47:44.726+00	t
15228	25.325	2026-02-04 06:47:53.74+00	t
15229	24.825	2026-02-04 06:47:56.778+00	t
15230	25.325	2026-02-04 06:47:59.766+00	t
15233	25.325	2026-02-04 06:48:08.829+00	t
15234	24.825	2026-02-04 06:48:11.816+00	t
15237	24.825	2026-02-04 06:48:20.879+00	t
15238	24.825	2026-02-04 06:48:23.868+00	t
15239	25.325	2026-02-04 06:48:26.906+00	t
15242	24.825	2026-02-04 06:48:35.92+00	t
15243	25.325	2026-02-04 06:48:38.957+00	t
15244	25.325	2026-02-04 06:48:41.945+00	t
15247	25.325	2026-02-04 06:48:51.008+00	t
15248	25.325	2026-02-04 06:48:53.997+00	t
15249	25.325	2026-02-04 06:48:57.034+00	t
15252	25.325	2026-02-04 06:49:06.048+00	t
15253	24.825	2026-02-04 06:49:09.084+00	t
15254	24.825	2026-02-04 06:49:12.073+00	t
15256	25.325	2026-02-04 06:49:18.099+00	t
15257	24.825	2026-02-04 06:49:21.136+00	t
15258	25.325	2026-02-04 06:49:24.124+00	t
15261	25.075	2026-02-04 06:49:33.187+00	t
15262	25.325	2026-02-04 06:49:36.176+00	t
15263	25.325	2026-02-04 06:49:39.213+00	t
15266	24.825	2026-02-04 06:49:48.226+00	t
15267	25.325	2026-02-04 06:49:51.264+00	t
15268	25.325	2026-02-04 06:49:54.253+00	t
15271	24.825	2026-02-04 06:50:03.316+00	t
15272	25.325	2026-02-04 06:50:06.304+00	t
15273	25.075	2026-02-04 06:50:09.341+00	t
15275	25.325	2026-02-04 06:50:15.367+00	t
15108	25.3	2026-02-04 06:41:52.202+00	t
15113	25.3	2026-02-04 06:42:07.29+00	t
15117	25.05	2026-02-04 06:42:19.341+00	t
15122	25.3	2026-02-04 06:42:34.381+00	t
15127	25.3	2026-02-04 06:42:49.47+00	t
15132	25.3	2026-02-04 06:43:04.509+00	t
15136	25.05	2026-02-04 06:43:16.56+00	t
15141	25.3	2026-02-04 06:43:31.649+00	t
15146	25.05	2026-02-04 06:43:46.689+00	t
15151	25.3	2026-02-04 06:44:01.777+00	t
15155	24.8	2026-02-04 06:44:13.829+00	t
15160	24.8	2026-02-04 06:44:28.869+00	t
15165	25.3	2026-02-04 06:44:43.958+00	t
15170	25.05	2026-02-04 06:44:58.997+00	t
15179	24.8	2026-02-04 06:45:26.137+00	t
15184	25.325	2026-02-04 06:45:41.177+00	t
15189	25.3	2026-02-04 06:45:56.265+00	t
15194	25.325	2026-02-04 06:46:11.305+00	t
15198	25.325	2026-02-04 06:46:23.356+00	t
15203	24.825	2026-02-04 06:46:38.444+00	t
15208	25.325	2026-02-04 06:46:53.485+00	t
15213	25.325	2026-02-04 06:47:08.573+00	t
15217	24.825	2026-02-04 06:47:20.624+00	t
15222	25.325	2026-02-04 06:47:35.663+00	t
15227	25.325	2026-02-04 06:47:50.752+00	t
15232	25.325	2026-02-04 06:48:05.791+00	t
15236	25.325	2026-02-04 06:48:17.843+00	t
15241	25.325	2026-02-04 06:48:32.931+00	t
15246	25.325	2026-02-04 06:48:47.971+00	t
15251	25.325	2026-02-04 06:49:03.059+00	t
15255	25.325	2026-02-04 06:49:15.111+00	t
15260	25.325	2026-02-04 06:49:30.15+00	t
15265	25.325	2026-02-04 06:49:45.239+00	t
15270	25.075	2026-02-04 06:50:00.278+00	t
15279	25.325	2026-02-04 06:50:27.417+00	t
15284	25.325	2026-02-04 06:50:42.458+00	t
15289	25.35	2026-02-04 06:50:57.546+00	t
15294	25.35	2026-02-04 06:51:12.586+00	t
15298	25.35	2026-02-04 06:51:24.636+00	t
15303	25.35	2026-02-04 06:51:39.725+00	t
15308	25.35	2026-02-04 06:51:54.764+00	t
15313	25.35	2026-02-04 06:52:09.854+00	t
15317	25.6	2026-02-04 06:52:21.904+00	t
15322	25.35	2026-02-04 06:52:36.944+00	t
15327	25.35	2026-02-04 06:52:52.032+00	t
15332	24.85	2026-02-04 06:53:07.072+00	t
15336	24.85	2026-02-04 06:53:19.124+00	t
15341	24.85	2026-02-04 06:53:34.212+00	t
15346	24.85	2026-02-04 06:53:49.251+00	t
15351	25.35	2026-02-04 06:54:04.34+00	t
15355	24.85	2026-02-04 06:54:16.391+00	t
15360	25.35	2026-02-04 06:54:31.431+00	t
15365	25.35	2026-02-04 06:54:46.519+00	t
15370	25.35	2026-02-04 06:55:01.559+00	t
15374	24.85	2026-02-04 06:55:13.61+00	t
15378	25.35	2026-02-04 06:55:25.661+00	t
15383	25.35	2026-02-04 06:55:40.75+00	t
15388	25.35	2026-02-04 06:55:55.789+00	t
15393	25.35	2026-02-04 06:56:10.878+00	t
15397	25.35	2026-02-04 06:56:22.928+00	t
15402	25.6	2026-02-04 06:56:37.968+00	t
15407	25.375	2026-02-04 06:56:53.057+00	t
15412	25.35	2026-02-04 06:57:08.095+00	t
15416	25.35	2026-02-04 06:57:20.146+00	t
15421	25.35	2026-02-04 06:57:35.233+00	t
15426	24.85	2026-02-04 06:57:50.272+00	t
15431	25.6	2026-02-04 06:58:05.361+00	t
15435	25.35	2026-02-04 06:58:17.413+00	t
15440	25.35	2026-02-04 06:58:32.452+00	t
15445	25.35	2026-02-04 06:58:47.54+00	t
15450	25.35	2026-02-04 06:59:02.58+00	t
15454	25.35	2026-02-04 06:59:14.632+00	t
15459	25.35	2026-02-04 06:59:29.72+00	t
15464	24.85	2026-02-04 06:59:44.76+00	t
15469	25.35	2026-02-04 06:59:59.848+00	t
15474	25.35	2026-02-04 07:00:14.887+00	t
15478	25.35	2026-02-04 07:00:26.939+00	t
15483	25.35	2026-02-04 07:00:42.028+00	t
15488	24.85	2026-02-04 07:00:57.067+00	t
15493	25.35	2026-02-04 07:01:12.155+00	t
15497	25.35	2026-02-04 07:01:24.206+00	t
15502	25.35	2026-02-04 07:01:39.247+00	t
15507	24.85	2026-02-04 07:01:54.334+00	t
15512	25.35	2026-02-04 07:02:09.374+00	t
15516	24.85	2026-02-04 07:02:21.425+00	t
15521	25.1	2026-02-04 07:02:36.513+00	t
15526	25.1	2026-02-04 07:02:51.552+00	t
15531	25.35	2026-02-04 07:03:06.641+00	t
15535	25.325	2026-02-04 07:03:18.692+00	t
15540	24.825	2026-02-04 07:03:33.732+00	t
15545	25.075	2026-02-04 07:03:48.82+00	t
15550	25.325	2026-02-04 07:04:03.861+00	t
15559	25.575	2026-02-04 07:04:31+00	t
15564	25.325	2026-02-04 07:04:46.039+00	t
15569	25.075	2026-02-04 07:05:01.127+00	t
15574	25.325	2026-02-04 07:05:16.166+00	t
15578	25.325	2026-02-04 07:05:28.218+00	t
15164	25.3	2026-02-04 06:44:40.92+00	t
15169	24.8	2026-02-04 06:44:56.009+00	t
15174	25.3	2026-02-04 06:45:11.049+00	t
15178	25.325	2026-02-04 06:45:23.1+00	t
15183	24.8	2026-02-04 06:45:38.188+00	t
15188	25.3	2026-02-04 06:45:53.228+00	t
15193	24.825	2026-02-04 06:46:08.316+00	t
15197	24.825	2026-02-04 06:46:20.368+00	t
15202	25.325	2026-02-04 06:46:35.407+00	t
15207	25.075	2026-02-04 06:46:50.496+00	t
15212	25.325	2026-02-04 06:47:05.535+00	t
15216	24.825	2026-02-04 06:47:17.587+00	t
15221	25.325	2026-02-04 06:47:32.674+00	t
15226	25.325	2026-02-04 06:47:47.715+00	t
15231	25.325	2026-02-04 06:48:02.803+00	t
15235	25.325	2026-02-04 06:48:14.854+00	t
15240	25.325	2026-02-04 06:48:29.894+00	t
15245	25.325	2026-02-04 06:48:44.982+00	t
15250	25.325	2026-02-04 06:49:00.021+00	t
15259	25.325	2026-02-04 06:49:27.162+00	t
15264	25.325	2026-02-04 06:49:42.201+00	t
15269	25.325	2026-02-04 06:49:57.289+00	t
15274	25.325	2026-02-04 06:50:12.33+00	t
15278	25.325	2026-02-04 06:50:24.381+00	t
15283	25.325	2026-02-04 06:50:39.469+00	t
15288	25.35	2026-02-04 06:50:54.509+00	t
15293	25.325	2026-02-04 06:51:09.597+00	t
15297	25.35	2026-02-04 06:51:21.648+00	t
15302	24.85	2026-02-04 06:51:36.688+00	t
15307	25.35	2026-02-04 06:51:51.778+00	t
15312	24.85	2026-02-04 06:52:06.816+00	t
15316	24.85	2026-02-04 06:52:18.867+00	t
15321	24.85	2026-02-04 06:52:33.955+00	t
15326	25.35	2026-02-04 06:52:48.996+00	t
15331	25.35	2026-02-04 06:53:04.084+00	t
15335	25.35	2026-02-04 06:53:16.135+00	t
15340	25.35	2026-02-04 06:53:31.174+00	t
15345	24.85	2026-02-04 06:53:46.263+00	t
15350	25.35	2026-02-04 06:54:01.302+00	t
15359	25.35	2026-02-04 06:54:28.442+00	t
15364	25.35	2026-02-04 06:54:43.482+00	t
15369	24.85	2026-02-04 06:54:58.57+00	t
15373	25.35	2026-02-04 06:55:10.622+00	t
15377	25.35	2026-02-04 06:55:22.673+00	t
15382	25.35	2026-02-04 06:55:37.712+00	t
15387	25.35	2026-02-04 06:55:52.801+00	t
15392	25.35	2026-02-04 06:56:07.841+00	t
15396	25.35	2026-02-04 06:56:19.892+00	t
15401	25.35	2026-02-04 06:56:34.98+00	t
15406	25.625	2026-02-04 06:56:50.02+00	t
15411	25.35	2026-02-04 06:57:05.106+00	t
15415	25.35	2026-02-04 06:57:17.158+00	t
15420	24.85	2026-02-04 06:57:32.196+00	t
15425	25.35	2026-02-04 06:57:47.285+00	t
15430	25.35	2026-02-04 06:58:02.324+00	t
15439	25.35	2026-02-04 06:58:29.463+00	t
15444	25.35	2026-02-04 06:58:44.504+00	t
15449	24.85	2026-02-04 06:58:59.592+00	t
15458	25.35	2026-02-04 06:59:26.682+00	t
15463	25.35	2026-02-04 06:59:41.771+00	t
15468	25.35	2026-02-04 06:59:56.81+00	t
15473	25.35	2026-02-04 07:00:11.9+00	t
15477	25.35	2026-02-04 07:00:23.95+00	t
15482	25.35	2026-02-04 07:00:38.99+00	t
15487	25.35	2026-02-04 07:00:54.078+00	t
15492	25.35	2026-02-04 07:01:09.119+00	t
15496	24.85	2026-02-04 07:01:21.17+00	t
15501	25.35	2026-02-04 07:01:36.258+00	t
15506	25.35	2026-02-04 07:01:51.296+00	t
15511	25.35	2026-02-04 07:02:06.385+00	t
15515	25.35	2026-02-04 07:02:18.437+00	t
15520	25.35	2026-02-04 07:02:33.476+00	t
15525	25.35	2026-02-04 07:02:48.564+00	t
15530	25.35	2026-02-04 07:03:03.604+00	t
15539	25.325	2026-02-04 07:03:30.744+00	t
15544	25.325	2026-02-04 07:03:45.784+00	t
15549	25.325	2026-02-04 07:04:00.872+00	t
15554	25.325	2026-02-04 07:04:15.911+00	t
15558	25.575	2026-02-04 07:04:27.962+00	t
15563	24.825	2026-02-04 07:04:43.051+00	t
15568	25.325	2026-02-04 07:04:58.09+00	t
15573	25.075	2026-02-04 07:05:13.177+00	t
15577	25.325	2026-02-04 07:05:25.229+00	t
15582	25.325	2026-02-04 07:05:40.269+00	t
15276	25.325	2026-02-04 06:50:18.355+00	t
15281	25.325	2026-02-04 06:50:33.444+00	t
15286	24.85	2026-02-04 06:50:48.483+00	t
15291	24.85	2026-02-04 06:51:03.572+00	t
15295	25.325	2026-02-04 06:51:15.622+00	t
15300	25.35	2026-02-04 06:51:30.663+00	t
15305	24.85	2026-02-04 06:51:45.75+00	t
15310	25.35	2026-02-04 06:52:00.791+00	t
15319	25.35	2026-02-04 06:52:27.93+00	t
15324	25.35	2026-02-04 06:52:42.969+00	t
15329	24.85	2026-02-04 06:52:58.058+00	t
15334	25.35	2026-02-04 06:53:13.098+00	t
15338	24.85	2026-02-04 06:53:25.149+00	t
15343	25.35	2026-02-04 06:53:40.237+00	t
15348	25.35	2026-02-04 06:53:55.277+00	t
15353	24.85	2026-02-04 06:54:10.365+00	t
15357	25.35	2026-02-04 06:54:22.417+00	t
15362	25.35	2026-02-04 06:54:37.456+00	t
15367	24.85	2026-02-04 06:54:52.545+00	t
15372	25.1	2026-02-04 06:55:07.584+00	t
15376	25.35	2026-02-04 06:55:19.635+00	t
15381	25.6	2026-02-04 06:55:34.723+00	t
15386	25.35	2026-02-04 06:55:49.764+00	t
15391	25.35	2026-02-04 06:56:04.852+00	t
15395	25.6	2026-02-04 06:56:16.903+00	t
15400	25.6	2026-02-04 06:56:31.943+00	t
15405	25.6	2026-02-04 06:56:47.031+00	t
15410	25.35	2026-02-04 06:57:02.069+00	t
15419	24.85	2026-02-04 06:57:29.208+00	t
15424	25.35	2026-02-04 06:57:44.247+00	t
15429	24.85	2026-02-04 06:57:59.335+00	t
15434	25.35	2026-02-04 06:58:14.375+00	t
15438	25.6	2026-02-04 06:58:26.427+00	t
15443	25.35	2026-02-04 06:58:41.515+00	t
15448	25.35	2026-02-04 06:58:56.555+00	t
15453	25.35	2026-02-04 06:59:11.643+00	t
15457	25.35	2026-02-04 06:59:23.694+00	t
15462	25.1	2026-02-04 06:59:38.734+00	t
15467	24.85	2026-02-04 06:59:53.823+00	t
15472	25.35	2026-02-04 07:00:08.862+00	t
15476	25.35	2026-02-04 07:00:20.914+00	t
15481	25.35	2026-02-04 07:00:36.002+00	t
15486	25.35	2026-02-04 07:00:51.042+00	t
15491	25.35	2026-02-04 07:01:06.13+00	t
15495	25.35	2026-02-04 07:01:18.181+00	t
15500	25.35	2026-02-04 07:01:33.22+00	t
15505	24.85	2026-02-04 07:01:48.309+00	t
15510	24.85	2026-02-04 07:02:03.348+00	t
15519	25.35	2026-02-04 07:02:30.487+00	t
15524	25.35	2026-02-04 07:02:45.527+00	t
15529	24.85	2026-02-04 07:03:00.615+00	t
15534	25.1	2026-02-04 07:03:15.655+00	t
15538	25.325	2026-02-04 07:03:27.706+00	t
15543	25.325	2026-02-04 07:03:42.795+00	t
15548	25.325	2026-02-04 07:03:57.834+00	t
15553	25.325	2026-02-04 07:04:12.923+00	t
15557	25.075	2026-02-04 07:04:24.973+00	t
15562	24.825	2026-02-04 07:04:40.014+00	t
15567	25.075	2026-02-04 07:04:55.101+00	t
15572	24.825	2026-02-04 07:05:10.141+00	t
15576	24.825	2026-02-04 07:05:22.192+00	t
15581	25.075	2026-02-04 07:05:37.28+00	t
15277	25.325	2026-02-04 06:50:21.392+00	t
15282	24.825	2026-02-04 06:50:36.431+00	t
15287	25.35	2026-02-04 06:50:51.52+00	t
15292	24.85	2026-02-04 06:51:06.559+00	t
15296	25.35	2026-02-04 06:51:18.611+00	t
15301	24.85	2026-02-04 06:51:33.699+00	t
15306	25.35	2026-02-04 06:51:48.739+00	t
15311	25.35	2026-02-04 06:52:03.827+00	t
15315	25.35	2026-02-04 06:52:15.879+00	t
15320	25.35	2026-02-04 06:52:30.919+00	t
15325	25.35	2026-02-04 06:52:46.007+00	t
15330	24.85	2026-02-04 06:53:01.046+00	t
15339	25.35	2026-02-04 06:53:28.187+00	t
15344	25.35	2026-02-04 06:53:43.226+00	t
15349	24.85	2026-02-04 06:53:58.314+00	t
15354	24.85	2026-02-04 06:54:13.354+00	t
15358	24.85	2026-02-04 06:54:25.405+00	t
15363	25.35	2026-02-04 06:54:40.493+00	t
15368	25.35	2026-02-04 06:54:55.534+00	t
15375	25.35	2026-02-04 06:55:16.647+00	t
15380	25.35	2026-02-04 06:55:31.687+00	t
15385	25.35	2026-02-04 06:55:46.775+00	t
15390	25.35	2026-02-04 06:56:01.815+00	t
15399	25.35	2026-02-04 06:56:28.955+00	t
15404	25.35	2026-02-04 06:56:43.994+00	t
15409	24.85	2026-02-04 06:56:59.081+00	t
15414	25.35	2026-02-04 06:57:14.12+00	t
15418	25.35	2026-02-04 06:57:26.171+00	t
15423	24.85	2026-02-04 06:57:41.258+00	t
15428	25.6	2026-02-04 06:57:56.299+00	t
15433	25.35	2026-02-04 06:58:11.387+00	t
15437	25.35	2026-02-04 06:58:23.438+00	t
15442	25.35	2026-02-04 06:58:38.477+00	t
15447	25.35	2026-02-04 06:58:53.566+00	t
15452	25.6	2026-02-04 06:59:08.606+00	t
15456	25.35	2026-02-04 06:59:20.657+00	t
15461	24.85	2026-02-04 06:59:35.745+00	t
15466	25.35	2026-02-04 06:59:50.785+00	t
15471	25.35	2026-02-04 07:00:05.873+00	t
15475	25.35	2026-02-04 07:00:17.925+00	t
15480	25.35	2026-02-04 07:00:32.965+00	t
15485	25.35	2026-02-04 07:00:48.053+00	t
15490	25.1	2026-02-04 07:01:03.092+00	t
15499	24.85	2026-02-04 07:01:30.233+00	t
15504	24.85	2026-02-04 07:01:45.271+00	t
15509	25.35	2026-02-04 07:02:00.359+00	t
15514	25.35	2026-02-04 07:02:15.399+00	t
15518	24.85	2026-02-04 07:02:27.451+00	t
15523	25.35	2026-02-04 07:02:42.539+00	t
15528	24.85	2026-02-04 07:02:57.579+00	t
15533	25.35	2026-02-04 07:03:12.667+00	t
15537	25.325	2026-02-04 07:03:24.718+00	t
15542	25.325	2026-02-04 07:03:39.757+00	t
15547	25.325	2026-02-04 07:03:54.846+00	t
15552	25.325	2026-02-04 07:04:09.886+00	t
15556	25.325	2026-02-04 07:04:21.937+00	t
15561	25.325	2026-02-04 07:04:37.025+00	t
15566	25.325	2026-02-04 07:04:52.064+00	t
15571	25.075	2026-02-04 07:05:07.152+00	t
15575	25.575	2026-02-04 07:05:19.204+00	t
15580	24.825	2026-02-04 07:05:34.243+00	t
15280	25.325	2026-02-04 06:50:30.406+00	t
15285	24.825	2026-02-04 06:50:45.494+00	t
15290	25.35	2026-02-04 06:51:00.534+00	t
15299	25.35	2026-02-04 06:51:27.674+00	t
15304	24.85	2026-02-04 06:51:42.714+00	t
15309	24.85	2026-02-04 06:51:57.802+00	t
15314	25.35	2026-02-04 06:52:12.841+00	t
15318	25.35	2026-02-04 06:52:24.893+00	t
15323	24.85	2026-02-04 06:52:39.982+00	t
15328	25.35	2026-02-04 06:52:55.021+00	t
15333	24.85	2026-02-04 06:53:10.109+00	t
15337	24.85	2026-02-04 06:53:22.16+00	t
15342	25.1	2026-02-04 06:53:37.2+00	t
15347	25.35	2026-02-04 06:53:52.288+00	t
15352	25.35	2026-02-04 06:54:07.329+00	t
15356	24.85	2026-02-04 06:54:19.379+00	t
15361	25.35	2026-02-04 06:54:34.468+00	t
15366	24.85	2026-02-04 06:54:49.507+00	t
15371	25.35	2026-02-04 06:55:04.596+00	t
15379	25.35	2026-02-04 06:55:28.698+00	t
15384	25.35	2026-02-04 06:55:43.738+00	t
15389	25.35	2026-02-04 06:55:58.826+00	t
15394	25.35	2026-02-04 06:56:13.866+00	t
15398	25.35	2026-02-04 06:56:25.917+00	t
15403	25.35	2026-02-04 06:56:41.006+00	t
15408	24.875	2026-02-04 06:56:56.043+00	t
15413	25.35	2026-02-04 06:57:11.131+00	t
15417	24.875	2026-02-04 06:57:23.183+00	t
15422	25.35	2026-02-04 06:57:38.222+00	t
15427	25.35	2026-02-04 06:57:53.31+00	t
15432	25.35	2026-02-04 06:58:08.35+00	t
15436	25.35	2026-02-04 06:58:20.401+00	t
15441	25.35	2026-02-04 06:58:35.49+00	t
15446	25.35	2026-02-04 06:58:50.529+00	t
15451	25.35	2026-02-04 06:59:05.618+00	t
15455	25.35	2026-02-04 06:59:17.668+00	t
15460	24.85	2026-02-04 06:59:32.708+00	t
15465	25.35	2026-02-04 06:59:47.797+00	t
15470	24.85	2026-02-04 07:00:02.837+00	t
15479	25.35	2026-02-04 07:00:29.976+00	t
15484	25.35	2026-02-04 07:00:45.015+00	t
15489	25.6	2026-02-04 07:01:00.104+00	t
15494	25.35	2026-02-04 07:01:15.144+00	t
15498	25.35	2026-02-04 07:01:27.195+00	t
15503	25.35	2026-02-04 07:01:42.283+00	t
15508	24.85	2026-02-04 07:01:57.322+00	t
15513	25.35	2026-02-04 07:02:12.411+00	t
15517	24.85	2026-02-04 07:02:24.462+00	t
15522	24.85	2026-02-04 07:02:39.501+00	t
15527	25.35	2026-02-04 07:02:54.59+00	t
15532	25.35	2026-02-04 07:03:09.629+00	t
15536	25.325	2026-02-04 07:03:21.681+00	t
15541	25.325	2026-02-04 07:03:36.769+00	t
15546	25.075	2026-02-04 07:03:51.81+00	t
15551	25.325	2026-02-04 07:04:06.897+00	t
15555	24.825	2026-02-04 07:04:18.948+00	t
15560	25.325	2026-02-04 07:04:33.989+00	t
15565	25.075	2026-02-04 07:04:49.076+00	t
15570	24.825	2026-02-04 07:05:04.115+00	t
15579	24.825	2026-02-04 07:05:31.255+00	t
15583	24.825	2026-02-04 07:05:43.306+00	t
15584	25.075	2026-02-04 07:05:46.294+00	t
15585	25.325	2026-02-04 07:05:49.332+00	t
15586	24.825	2026-02-04 07:05:52.319+00	t
15587	25.325	2026-02-04 07:05:55.356+00	t
15588	25.325	2026-02-04 07:05:58.393+00	t
15589	25.075	2026-02-04 07:06:01.429+00	t
15590	25.325	2026-02-04 07:06:04.467+00	t
15591	25.075	2026-02-04 07:06:07.505+00	t
15592	24.825	2026-02-04 07:06:10.54+00	t
15593	25.325	2026-02-04 07:06:13.577+00	t
15594	25.325	2026-02-04 07:06:16.614+00	t
15595	25.075	2026-02-04 07:06:19.65+00	t
15596	25.325	2026-02-04 07:06:22.688+00	t
15597	25.325	2026-02-04 07:06:25.677+00	t
15598	25.325	2026-02-04 07:06:28.714+00	t
15599	25.325	2026-02-04 07:06:31.703+00	t
15600	25.075	2026-02-04 07:06:34.74+00	t
15601	25.075	2026-02-04 07:06:37.729+00	t
15602	25.325	2026-02-04 07:06:40.766+00	t
15603	25.075	2026-02-04 07:06:43.754+00	t
15604	25.075	2026-02-04 07:06:46.791+00	t
15605	25.325	2026-02-04 07:06:49.78+00	t
15606	24.825	2026-02-04 07:06:52.817+00	t
15607	25.075	2026-02-04 07:06:55.805+00	t
15608	25.075	2026-02-04 07:06:58.843+00	t
15609	25.325	2026-02-04 07:07:01.83+00	t
15610	25.075	2026-02-04 07:07:04.868+00	t
15611	25.075	2026-02-04 07:07:07.857+00	t
15612	25.075	2026-02-04 07:07:10.936+00	t
15613	25.075	2026-02-04 07:07:13.883+00	t
15614	25.075	2026-02-04 07:07:16.92+00	t
15615	25.075	2026-02-04 07:07:19.909+00	t
15616	25.325	2026-02-04 07:07:22.946+00	t
15617	25.075	2026-02-04 07:07:25.934+00	t
15618	24.825	2026-02-04 07:07:28.972+00	t
15619	25.075	2026-02-04 07:07:31.959+00	t
15620	25.05	2026-02-04 07:07:34.997+00	t
15621	25.325	2026-02-04 07:07:37.984+00	t
15622	25.05	2026-02-04 07:07:41.02+00	t
15623	25.3	2026-02-04 07:07:44.007+00	t
15624	24.8	2026-02-04 07:07:47.044+00	t
15625	25.075	2026-02-04 07:07:50.03+00	t
15626	25.075	2026-02-04 07:07:53.068+00	t
15627	25.075	2026-02-04 07:07:56.056+00	t
15628	24.825	2026-02-04 07:07:59.093+00	t
15629	25.075	2026-02-04 07:08:02.081+00	t
15630	25.3	2026-02-04 07:08:05.118+00	t
15631	25.05	2026-02-04 07:08:08.155+00	t
15632	25.3	2026-02-04 07:08:11.191+00	t
15633	25.05	2026-02-04 07:08:14.227+00	t
15634	25.05	2026-02-04 07:08:17.263+00	t
15635	24.8	2026-02-04 07:08:20.3+00	t
15636	25.05	2026-02-04 07:08:23.286+00	t
15637	25.3	2026-02-04 07:08:26.323+00	t
15638	25.3	2026-02-04 07:08:29.359+00	t
15639	25.05	2026-02-04 07:08:32.396+00	t
15640	25.05	2026-02-04 07:08:35.433+00	t
15641	25.05	2026-02-04 07:08:38.419+00	t
15642	25.55	2026-02-04 07:08:41.456+00	t
15643	25.3	2026-02-04 07:08:44.492+00	t
15644	25.05	2026-02-04 07:08:47.528+00	t
15645	25.05	2026-02-04 07:08:50.565+00	t
15646	25.05	2026-02-04 07:08:53.551+00	t
15647	25.05	2026-02-04 07:08:56.588+00	t
15648	25.55	2026-02-04 07:08:59.624+00	t
15649	25.3	2026-02-04 07:09:02.659+00	t
15650	25.3	2026-02-04 07:09:05.696+00	t
15651	24.8	2026-02-04 07:09:08.734+00	t
15652	24.8	2026-02-04 07:09:11.72+00	t
15653	24.8	2026-02-04 07:09:14.757+00	t
15654	25.05	2026-02-04 07:09:17.793+00	t
15655	25.05	2026-02-04 07:09:20.828+00	t
15656	24.8	2026-02-04 07:09:23.865+00	t
15657	25.05	2026-02-04 07:09:26.852+00	t
15658	25.3	2026-02-04 07:09:29.889+00	t
15659	25.3	2026-02-04 07:09:32.926+00	t
15664	25.05	2026-02-04 07:09:48.059+00	t
15669	25.05	2026-02-04 07:10:03.238+00	t
15678	25.05	2026-02-04 07:10:30.465+00	t
15683	25.05	2026-02-04 07:10:45.599+00	t
15688	25.025	2026-02-04 07:11:00.728+00	t
15693	25.025	2026-02-04 07:11:15.907+00	t
15697	24.8	2026-02-04 07:11:28.002+00	t
15702	25.025	2026-02-04 07:11:43.135+00	t
15707	24.775	2026-02-04 07:11:58.264+00	t
15712	25.025	2026-02-04 07:12:13.445+00	t
15716	25.025	2026-02-04 07:12:25.54+00	t
15721	24.775	2026-02-04 07:12:40.672+00	t
15726	25.025	2026-02-04 07:12:55.85+00	t
15731	25.025	2026-02-04 07:13:10.981+00	t
15735	25.025	2026-02-04 07:13:23.077+00	t
15740	25.025	2026-02-04 07:13:38.207+00	t
15745	25.025	2026-02-04 07:13:53.386+00	t
15750	25.025	2026-02-04 07:14:08.47+00	t
15754	24.525	2026-02-04 07:14:20.566+00	t
15759	25.025	2026-02-04 07:14:35.695+00	t
15764	24.775	2026-02-04 07:14:50.874+00	t
15769	25.025	2026-02-04 07:15:06.005+00	t
15778	24.775	2026-02-04 07:15:33.23+00	t
15783	25.025	2026-02-04 07:15:48.41+00	t
15788	25.025	2026-02-04 07:16:03.541+00	t
15797	25.0	2026-02-04 07:16:30.719+00	t
15802	25.0	2026-02-04 07:16:45.899+00	t
15807	24.5	2026-02-04 07:17:01.029+00	t
15812	24.5	2026-02-04 07:17:16.16+00	t
15816	25.025	2026-02-04 07:17:28.303+00	t
15821	24.5	2026-02-04 07:17:43.434+00	t
15826	25.0	2026-02-04 07:17:58.565+00	t
15831	25.0	2026-02-04 07:18:13.696+00	t
15835	25.0	2026-02-04 07:18:25.842+00	t
15840	25.0	2026-02-04 07:18:40.923+00	t
15845	24.5	2026-02-04 07:18:56.055+00	t
15850	25.0	2026-02-04 07:19:11.184+00	t
15854	25.0	2026-02-04 07:19:23.327+00	t
15859	24.5	2026-02-04 07:19:38.458+00	t
15864	24.975	2026-02-04 07:19:53.594+00	t
15869	24.475	2026-02-04 07:20:08.683+00	t
15873	24.5	2026-02-04 07:20:20.729+00	t
15878	24.975	2026-02-04 07:20:35.912+00	t
15883	25.0	2026-02-04 07:20:51.045+00	t
15888	25.0	2026-02-04 07:21:06.129+00	t
15897	24.475	2026-02-04 07:21:33.317+00	t
15902	24.975	2026-02-04 07:21:48.451+00	t
15907	24.475	2026-02-04 07:22:03.492+00	t
15912	24.975	2026-02-04 07:22:18.58+00	t
15916	24.975	2026-02-04 07:22:30.63+00	t
15921	24.975	2026-02-04 07:22:45.766+00	t
15926	24.975	2026-02-04 07:23:00.806+00	t
15931	24.975	2026-02-04 07:23:15.895+00	t
15935	24.975	2026-02-04 07:23:27.947+00	t
15940	24.975	2026-02-04 07:23:42.986+00	t
15945	24.475	2026-02-04 07:23:58.074+00	t
15950	24.975	2026-02-04 07:24:13.114+00	t
15954	24.975	2026-02-04 07:24:25.166+00	t
15959	24.475	2026-02-04 07:24:40.255+00	t
15964	24.975	2026-02-04 07:24:55.295+00	t
15969	24.975	2026-02-04 07:25:10.383+00	t
15973	24.975	2026-02-04 07:25:22.435+00	t
15978	24.975	2026-02-04 07:25:37.474+00	t
15983	24.975	2026-02-04 07:25:52.563+00	t
15988	24.475	2026-02-04 07:26:07.697+00	t
15992	24.975	2026-02-04 07:26:19.845+00	t
15997	24.975	2026-02-04 07:26:34.932+00	t
16002	24.975	2026-02-04 07:26:50.117+00	t
16007	24.975	2026-02-04 07:27:05.299+00	t
16016	24.475	2026-02-04 07:27:32.581+00	t
16021	24.475	2026-02-04 07:27:47.671+00	t
16026	24.475	2026-02-04 07:28:02.76+00	t
16031	24.95	2026-02-04 07:28:17.822+00	t
16035	24.975	2026-02-04 07:28:29.921+00	t
16040	24.975	2026-02-04 07:28:44.96+00	t
16045	24.975	2026-02-04 07:29:00.095+00	t
16050	24.95	2026-02-04 07:29:15.182+00	t
16054	24.475	2026-02-04 07:29:27.327+00	t
16059	24.95	2026-02-04 07:29:42.461+00	t
16064	24.975	2026-02-04 07:29:57.592+00	t
16069	24.95	2026-02-04 07:30:12.728+00	t
16073	24.95	2026-02-04 07:30:24.872+00	t
16078	24.95	2026-02-04 07:30:40.003+00	t
16083	24.95	2026-02-04 07:30:55.085+00	t
16088	24.975	2026-02-04 07:31:10.166+00	t
16092	24.45	2026-02-04 07:31:22.261+00	t
16097	24.475	2026-02-04 07:31:37.44+00	t
16102	24.975	2026-02-04 07:31:52.574+00	t
16107	24.45	2026-02-04 07:32:07.709+00	t
16116	24.95	2026-02-04 07:32:34.982+00	t
16121	24.95	2026-02-04 07:32:50.071+00	t
16126	24.45	2026-02-04 07:33:05.16+00	t
16131	24.45	2026-02-04 07:33:20.242+00	t
16135	24.95	2026-02-04 07:33:32.339+00	t
16140	24.975	2026-02-04 07:33:47.52+00	t
16145	24.45	2026-02-04 07:34:02.704+00	t
16150	24.45	2026-02-04 07:34:17.792+00	t
16154	24.7	2026-02-04 07:34:29.888+00	t
16159	24.45	2026-02-04 07:34:44.975+00	t
16164	24.45	2026-02-04 07:35:00.063+00	t
16169	24.95	2026-02-04 07:35:15.103+00	t
16173	24.95	2026-02-04 07:35:27.155+00	t
16178	24.95	2026-02-04 07:35:42.244+00	t
16183	24.95	2026-02-04 07:35:57.33+00	t
16188	24.45	2026-02-04 07:36:12.419+00	t
16192	24.95	2026-02-04 07:36:24.47+00	t
16197	24.95	2026-02-04 07:36:39.653+00	t
16202	24.45	2026-02-04 07:36:54.693+00	t
16207	24.95	2026-02-04 07:37:09.782+00	t
16211	24.95	2026-02-04 07:37:21.834+00	t
16216	24.95	2026-02-04 07:37:36.92+00	t
16221	24.45	2026-02-04 07:37:52.103+00	t
15660	25.05	2026-02-04 07:09:35.961+00	t
15665	25.05	2026-02-04 07:09:51.095+00	t
15670	24.8	2026-02-04 07:10:06.225+00	t
15674	25.05	2026-02-04 07:10:18.37+00	t
15679	24.8	2026-02-04 07:10:33.501+00	t
15684	24.8	2026-02-04 07:10:48.634+00	t
15689	25.025	2026-02-04 07:11:03.764+00	t
15698	25.025	2026-02-04 07:11:31.039+00	t
15703	25.025	2026-02-04 07:11:46.17+00	t
15708	25.025	2026-02-04 07:12:01.301+00	t
15713	25.025	2026-02-04 07:12:16.432+00	t
15717	25.025	2026-02-04 07:12:28.576+00	t
15722	25.025	2026-02-04 07:12:43.707+00	t
15727	25.025	2026-02-04 07:12:58.837+00	t
15732	25.025	2026-02-04 07:13:14.017+00	t
15736	25.025	2026-02-04 07:13:26.112+00	t
15741	25.025	2026-02-04 07:13:41.244+00	t
15746	25.025	2026-02-04 07:13:56.373+00	t
15751	25.025	2026-02-04 07:14:11.506+00	t
15755	25.025	2026-02-04 07:14:23.601+00	t
15760	25.025	2026-02-04 07:14:38.731+00	t
15765	25.025	2026-02-04 07:14:53.861+00	t
15770	25.025	2026-02-04 07:15:09.041+00	t
15774	25.025	2026-02-04 07:15:21.136+00	t
15779	25.025	2026-02-04 07:15:36.268+00	t
15784	25.025	2026-02-04 07:15:51.446+00	t
15789	25.025	2026-02-04 07:16:06.577+00	t
15793	25.0	2026-02-04 07:16:18.674+00	t
15798	24.5	2026-02-04 07:16:33.757+00	t
15803	25.0	2026-02-04 07:16:48.935+00	t
15808	25.0	2026-02-04 07:17:04.065+00	t
15817	25.0	2026-02-04 07:17:31.29+00	t
15822	25.0	2026-02-04 07:17:46.47+00	t
15827	25.0	2026-02-04 07:18:01.601+00	t
15832	25.0	2026-02-04 07:18:16.732+00	t
15836	25.25	2026-02-04 07:18:28.826+00	t
15841	25.0	2026-02-04 07:18:43.959+00	t
15846	25.0	2026-02-04 07:18:59.09+00	t
15851	25.0	2026-02-04 07:19:14.22+00	t
15855	25.0	2026-02-04 07:19:26.314+00	t
15860	24.975	2026-02-04 07:19:41.494+00	t
15865	24.975	2026-02-04 07:19:56.631+00	t
15870	25.0	2026-02-04 07:20:11.67+00	t
15874	25.0	2026-02-04 07:20:23.766+00	t
15879	24.975	2026-02-04 07:20:38.948+00	t
15884	24.5	2026-02-04 07:20:54.081+00	t
15889	24.975	2026-02-04 07:21:09.165+00	t
15893	24.975	2026-02-04 07:21:21.215+00	t
15898	24.975	2026-02-04 07:21:36.305+00	t
15903	24.975	2026-02-04 07:21:51.44+00	t
15908	24.475	2026-02-04 07:22:06.529+00	t
15917	24.975	2026-02-04 07:22:33.666+00	t
15922	24.975	2026-02-04 07:22:48.755+00	t
15927	24.475	2026-02-04 07:23:03.844+00	t
15932	24.475	2026-02-04 07:23:18.884+00	t
15936	24.475	2026-02-04 07:23:30.934+00	t
15941	24.975	2026-02-04 07:23:46.023+00	t
15946	24.975	2026-02-04 07:24:01.063+00	t
15951	24.975	2026-02-04 07:24:16.153+00	t
15955	24.475	2026-02-04 07:24:28.204+00	t
15960	24.975	2026-02-04 07:24:43.244+00	t
15965	24.975	2026-02-04 07:24:58.332+00	t
15970	24.975	2026-02-04 07:25:13.372+00	t
15974	24.475	2026-02-04 07:25:25.422+00	t
15979	24.975	2026-02-04 07:25:40.511+00	t
15984	24.975	2026-02-04 07:25:55.55+00	t
15989	24.475	2026-02-04 07:26:10.735+00	t
15993	24.975	2026-02-04 07:26:22.88+00	t
15998	24.975	2026-02-04 07:26:37.968+00	t
16003	24.975	2026-02-04 07:26:53.153+00	t
16008	24.975	2026-02-04 07:27:08.288+00	t
16012	24.975	2026-02-04 07:27:20.435+00	t
16017	24.975	2026-02-04 07:27:35.619+00	t
16022	24.975	2026-02-04 07:27:50.708+00	t
16027	24.475	2026-02-04 07:28:05.748+00	t
16036	24.975	2026-02-04 07:28:32.91+00	t
16041	24.975	2026-02-04 07:28:47.996+00	t
16046	24.475	2026-02-04 07:29:03.132+00	t
16051	24.475	2026-02-04 07:29:18.217+00	t
16055	24.975	2026-02-04 07:29:30.363+00	t
16060	24.95	2026-02-04 07:29:45.496+00	t
16065	24.975	2026-02-04 07:30:00.628+00	t
16070	24.45	2026-02-04 07:30:15.765+00	t
16074	24.95	2026-02-04 07:30:27.858+00	t
16079	24.45	2026-02-04 07:30:43.039+00	t
16084	24.95	2026-02-04 07:30:58.12+00	t
16089	24.975	2026-02-04 07:31:13.202+00	t
16093	24.95	2026-02-04 07:31:25.298+00	t
16098	24.95	2026-02-04 07:31:40.429+00	t
16103	24.475	2026-02-04 07:31:55.61+00	t
16108	24.45	2026-02-04 07:32:10.744+00	t
16112	24.95	2026-02-04 07:32:22.84+00	t
16117	24.95	2026-02-04 07:32:37.971+00	t
16122	24.95	2026-02-04 07:32:53.108+00	t
16127	24.95	2026-02-04 07:33:08.146+00	t
16136	24.95	2026-02-04 07:33:35.375+00	t
16141	24.45	2026-02-04 07:33:50.557+00	t
16146	24.95	2026-02-04 07:34:05.742+00	t
16151	24.45	2026-02-04 07:34:20.828+00	t
16155	24.45	2026-02-04 07:34:32.875+00	t
16160	24.45	2026-02-04 07:34:48.012+00	t
16165	24.45	2026-02-04 07:35:03.051+00	t
16170	24.45	2026-02-04 07:35:18.141+00	t
16174	24.45	2026-02-04 07:35:30.193+00	t
16179	24.95	2026-02-04 07:35:45.233+00	t
16184	24.45	2026-02-04 07:36:00.367+00	t
16189	24.95	2026-02-04 07:36:15.456+00	t
16193	24.45	2026-02-04 07:36:27.506+00	t
16198	24.45	2026-02-04 07:36:42.642+00	t
16203	24.95	2026-02-04 07:36:57.731+00	t
16208	24.45	2026-02-04 07:37:12.774+00	t
16212	24.45	2026-02-04 07:37:24.822+00	t
16217	24.95	2026-02-04 07:37:39.956+00	t
16222	24.45	2026-02-04 07:37:55.141+00	t
15661	25.05	2026-02-04 07:09:38.997+00	t
15666	24.8	2026-02-04 07:09:54.131+00	t
15671	25.05	2026-02-04 07:10:09.262+00	t
15675	25.05	2026-02-04 07:10:21.356+00	t
15680	25.3	2026-02-04 07:10:36.537+00	t
15685	25.05	2026-02-04 07:10:51.67+00	t
15690	24.775	2026-02-04 07:11:06.8+00	t
15694	24.775	2026-02-04 07:11:18.894+00	t
15699	25.025	2026-02-04 07:11:34.074+00	t
15704	25.025	2026-02-04 07:11:49.206+00	t
15709	24.775	2026-02-04 07:12:04.337+00	t
15718	24.775	2026-02-04 07:12:31.612+00	t
15723	25.025	2026-02-04 07:12:46.743+00	t
15728	25.025	2026-02-04 07:13:01.874+00	t
15733	25.025	2026-02-04 07:13:17.003+00	t
15737	25.025	2026-02-04 07:13:29.148+00	t
15742	25.025	2026-02-04 07:13:44.279+00	t
15747	25.025	2026-02-04 07:13:59.412+00	t
15752	25.025	2026-02-04 07:14:14.493+00	t
15756	24.525	2026-02-04 07:14:26.637+00	t
15761	25.025	2026-02-04 07:14:41.767+00	t
15766	24.525	2026-02-04 07:14:56.898+00	t
15771	25.025	2026-02-04 07:15:12.077+00	t
15775	25.025	2026-02-04 07:15:24.172+00	t
15780	25.025	2026-02-04 07:15:39.303+00	t
15785	25.025	2026-02-04 07:15:54.432+00	t
15790	25.0	2026-02-04 07:16:09.613+00	t
15794	24.5	2026-02-04 07:16:21.66+00	t
15799	25.0	2026-02-04 07:16:36.792+00	t
15804	25.0	2026-02-04 07:16:51.921+00	t
15809	25.0	2026-02-04 07:17:07.1+00	t
15813	25.0	2026-02-04 07:17:19.196+00	t
15818	25.0	2026-02-04 07:17:34.327+00	t
15823	25.0	2026-02-04 07:17:49.456+00	t
15828	25.0	2026-02-04 07:18:04.637+00	t
15837	25.0	2026-02-04 07:18:31.865+00	t
15842	24.5	2026-02-04 07:18:46.945+00	t
15847	25.0	2026-02-04 07:19:02.126+00	t
15852	25.0	2026-02-04 07:19:17.256+00	t
15856	25.0	2026-02-04 07:19:29.351+00	t
15861	24.475	2026-02-04 07:19:44.531+00	t
15866	24.975	2026-02-04 07:19:59.62+00	t
15871	25.0	2026-02-04 07:20:14.707+00	t
15875	25.0	2026-02-04 07:20:26.802+00	t
15880	25.0	2026-02-04 07:20:41.984+00	t
15885	24.975	2026-02-04 07:20:57.068+00	t
15890	24.975	2026-02-04 07:21:12.154+00	t
15894	24.475	2026-02-04 07:21:24.253+00	t
15899	24.475	2026-02-04 07:21:39.341+00	t
15904	24.975	2026-02-04 07:21:54.478+00	t
15909	24.975	2026-02-04 07:22:09.517+00	t
15913	24.475	2026-02-04 07:22:21.568+00	t
15918	24.475	2026-02-04 07:22:36.702+00	t
15923	24.975	2026-02-04 07:22:51.792+00	t
15928	24.475	2026-02-04 07:23:06.832+00	t
15937	24.475	2026-02-04 07:23:33.972+00	t
15942	24.475	2026-02-04 07:23:49.011+00	t
15947	24.475	2026-02-04 07:24:04.1+00	t
15952	24.975	2026-02-04 07:24:19.14+00	t
15956	24.975	2026-02-04 07:24:31.193+00	t
15961	24.975	2026-02-04 07:24:46.28+00	t
15966	24.975	2026-02-04 07:25:01.321+00	t
15971	24.475	2026-02-04 07:25:16.408+00	t
15975	24.975	2026-02-04 07:25:28.46+00	t
15980	24.475	2026-02-04 07:25:43.5+00	t
15985	24.975	2026-02-04 07:25:58.587+00	t
15990	24.975	2026-02-04 07:26:13.772+00	t
15994	24.475	2026-02-04 07:26:25.918+00	t
15999	24.475	2026-02-04 07:26:41.005+00	t
16004	24.475	2026-02-04 07:26:56.19+00	t
16009	24.975	2026-02-04 07:27:11.325+00	t
16013	24.975	2026-02-04 07:27:23.471+00	t
16018	24.475	2026-02-04 07:27:38.657+00	t
16023	24.975	2026-02-04 07:27:53.697+00	t
16028	24.975	2026-02-04 07:28:08.785+00	t
16032	24.95	2026-02-04 07:28:20.859+00	t
16037	24.975	2026-02-04 07:28:35.946+00	t
16042	24.975	2026-02-04 07:28:51.032+00	t
16047	24.975	2026-02-04 07:29:06.121+00	t
16056	24.975	2026-02-04 07:29:33.4+00	t
16061	24.95	2026-02-04 07:29:48.532+00	t
16066	24.475	2026-02-04 07:30:03.665+00	t
16071	24.95	2026-02-04 07:30:18.8+00	t
16075	24.45	2026-02-04 07:30:30.896+00	t
16080	24.95	2026-02-04 07:30:46.025+00	t
16085	24.45	2026-02-04 07:31:01.156+00	t
16090	24.95	2026-02-04 07:31:16.239+00	t
16094	24.45	2026-02-04 07:31:28.334+00	t
16099	24.45	2026-02-04 07:31:43.467+00	t
16104	24.475	2026-02-04 07:31:58.648+00	t
16109	24.45	2026-02-04 07:32:13.78+00	t
16113	24.95	2026-02-04 07:32:25.876+00	t
16118	24.95	2026-02-04 07:32:41.009+00	t
16123	24.95	2026-02-04 07:32:56.097+00	t
16128	24.45	2026-02-04 07:33:11.183+00	t
16132	24.95	2026-02-04 07:33:23.277+00	t
16137	24.475	2026-02-04 07:33:38.411+00	t
16142	24.45	2026-02-04 07:33:53.595+00	t
16147	24.95	2026-02-04 07:34:08.73+00	t
16156	24.95	2026-02-04 07:34:35.912+00	t
16161	24.95	2026-02-04 07:34:51+00	t
16166	24.95	2026-02-04 07:35:06.089+00	t
16171	24.95	2026-02-04 07:35:21.129+00	t
16175	24.45	2026-02-04 07:35:33.181+00	t
16180	24.95	2026-02-04 07:35:48.269+00	t
16185	24.45	2026-02-04 07:36:03.405+00	t
16190	24.45	2026-02-04 07:36:18.445+00	t
16194	24.95	2026-02-04 07:36:30.543+00	t
16199	24.95	2026-02-04 07:36:45.679+00	t
16204	24.45	2026-02-04 07:37:00.718+00	t
16209	24.95	2026-02-04 07:37:15.808+00	t
16213	24.95	2026-02-04 07:37:27.859+00	t
16218	24.95	2026-02-04 07:37:42.992+00	t
16223	24.45	2026-02-04 07:37:58.178+00	t
15662	25.05	2026-02-04 07:09:42.034+00	t
15667	25.05	2026-02-04 07:09:57.166+00	t
15672	25.05	2026-02-04 07:10:12.297+00	t
15676	25.05	2026-02-04 07:10:24.394+00	t
15681	25.05	2026-02-04 07:10:39.525+00	t
15686	25.025	2026-02-04 07:10:54.706+00	t
15691	25.025	2026-02-04 07:11:09.835+00	t
15695	25.025	2026-02-04 07:11:21.931+00	t
15700	25.05	2026-02-04 07:11:37.061+00	t
15705	25.025	2026-02-04 07:11:52.242+00	t
15710	25.05	2026-02-04 07:12:07.373+00	t
15714	25.025	2026-02-04 07:12:19.469+00	t
15719	24.525	2026-02-04 07:12:34.647+00	t
15724	25.025	2026-02-04 07:12:49.779+00	t
15729	24.775	2026-02-04 07:13:04.91+00	t
15738	25.025	2026-02-04 07:13:32.184+00	t
15743	25.025	2026-02-04 07:13:47.315+00	t
15748	24.525	2026-02-04 07:14:02.448+00	t
15753	25.025	2026-02-04 07:14:17.53+00	t
15757	25.025	2026-02-04 07:14:29.673+00	t
15762	24.775	2026-02-04 07:14:44.803+00	t
15767	25.025	2026-02-04 07:14:59.934+00	t
15772	25.025	2026-02-04 07:15:15.063+00	t
15776	25.025	2026-02-04 07:15:27.208+00	t
15781	24.775	2026-02-04 07:15:42.339+00	t
15786	25.025	2026-02-04 07:15:57.47+00	t
15791	25.0	2026-02-04 07:16:12.599+00	t
15795	24.5	2026-02-04 07:16:24.697+00	t
15800	25.0	2026-02-04 07:16:39.828+00	t
15805	25.0	2026-02-04 07:16:54.958+00	t
15810	25.0	2026-02-04 07:17:10.087+00	t
15814	24.5	2026-02-04 07:17:22.232+00	t
15819	25.0	2026-02-04 07:17:37.363+00	t
15824	25.0	2026-02-04 07:17:52.494+00	t
15829	24.75	2026-02-04 07:18:07.672+00	t
15833	25.0	2026-02-04 07:18:19.768+00	t
15838	25.0	2026-02-04 07:18:34.901+00	t
15843	25.0	2026-02-04 07:18:49.983+00	t
15848	25.0	2026-02-04 07:19:05.161+00	t
15857	24.5	2026-02-04 07:19:32.387+00	t
15862	24.475	2026-02-04 07:19:47.567+00	t
15867	24.975	2026-02-04 07:20:02.657+00	t
15872	25.0	2026-02-04 07:20:17.742+00	t
15876	24.475	2026-02-04 07:20:29.838+00	t
15881	24.975	2026-02-04 07:20:45.021+00	t
15886	24.475	2026-02-04 07:21:00.106+00	t
15891	24.975	2026-02-04 07:21:15.191+00	t
15895	24.975	2026-02-04 07:21:27.291+00	t
15900	24.975	2026-02-04 07:21:42.378+00	t
15905	24.475	2026-02-04 07:21:57.466+00	t
15910	24.975	2026-02-04 07:22:12.554+00	t
15914	24.975	2026-02-04 07:22:24.606+00	t
15919	24.475	2026-02-04 07:22:39.741+00	t
15924	24.975	2026-02-04 07:22:54.781+00	t
15929	24.975	2026-02-04 07:23:09.869+00	t
15933	24.975	2026-02-04 07:23:21.92+00	t
15938	24.975	2026-02-04 07:23:36.961+00	t
15943	24.975	2026-02-04 07:23:52.049+00	t
15948	24.975	2026-02-04 07:24:07.089+00	t
15957	24.975	2026-02-04 07:24:34.23+00	t
15962	24.975	2026-02-04 07:24:49.269+00	t
15967	24.975	2026-02-04 07:25:04.358+00	t
15972	24.975	2026-02-04 07:25:19.397+00	t
15976	24.475	2026-02-04 07:25:31.449+00	t
15981	24.975	2026-02-04 07:25:46.536+00	t
15986	24.475	2026-02-04 07:26:01.624+00	t
15991	24.475	2026-02-04 07:26:16.808+00	t
15995	24.975	2026-02-04 07:26:28.907+00	t
16000	24.975	2026-02-04 07:26:44.042+00	t
16005	24.975	2026-02-04 07:26:59.226+00	t
16010	24.975	2026-02-04 07:27:14.361+00	t
16014	24.975	2026-02-04 07:27:26.508+00	t
16019	24.975	2026-02-04 07:27:41.646+00	t
16024	24.475	2026-02-04 07:27:56.734+00	t
16029	24.95	2026-02-04 07:28:11.773+00	t
16033	24.975	2026-02-04 07:28:23.895+00	t
16038	24.975	2026-02-04 07:28:38.934+00	t
16043	24.975	2026-02-04 07:28:54.069+00	t
16048	24.95	2026-02-04 07:29:09.158+00	t
16052	24.95	2026-02-04 07:29:21.254+00	t
16057	24.45	2026-02-04 07:29:36.439+00	t
16062	24.95	2026-02-04 07:29:51.518+00	t
16067	24.475	2026-02-04 07:30:06.702+00	t
16076	24.95	2026-02-04 07:30:33.932+00	t
16081	24.95	2026-02-04 07:30:49.063+00	t
16086	24.975	2026-02-04 07:31:04.143+00	t
16091	24.95	2026-02-04 07:31:19.275+00	t
16095	24.95	2026-02-04 07:31:31.369+00	t
16100	24.45	2026-02-04 07:31:46.502+00	t
16105	24.45	2026-02-04 07:32:01.637+00	t
16110	24.45	2026-02-04 07:32:16.816+00	t
16114	24.95	2026-02-04 07:32:28.911+00	t
16119	24.95	2026-02-04 07:32:44.045+00	t
16124	24.95	2026-02-04 07:32:59.134+00	t
16129	24.45	2026-02-04 07:33:14.219+00	t
16133	24.95	2026-02-04 07:33:26.313+00	t
16138	24.45	2026-02-04 07:33:41.447+00	t
16143	24.95	2026-02-04 07:33:56.632+00	t
16148	24.95	2026-02-04 07:34:11.768+00	t
16152	24.45	2026-02-04 07:34:23.863+00	t
16157	24.95	2026-02-04 07:34:38.948+00	t
16162	24.45	2026-02-04 07:34:54.037+00	t
16167	24.95	2026-02-04 07:35:09.078+00	t
16176	24.95	2026-02-04 07:35:36.219+00	t
16181	24.95	2026-02-04 07:35:51.258+00	t
16186	24.45	2026-02-04 07:36:06.394+00	t
16191	24.95	2026-02-04 07:36:21.481+00	t
16195	24.45	2026-02-04 07:36:33.579+00	t
16200	24.95	2026-02-04 07:36:48.668+00	t
16205	24.95	2026-02-04 07:37:03.756+00	t
16210	24.45	2026-02-04 07:37:18.796+00	t
16214	24.95	2026-02-04 07:37:30.847+00	t
16219	24.95	2026-02-04 07:37:46.029+00	t
16224	24.95	2026-02-04 07:38:01.216+00	t
15663	25.05	2026-02-04 07:09:45.022+00	t
15668	24.8	2026-02-04 07:10:00.202+00	t
15673	24.8	2026-02-04 07:10:15.333+00	t
15677	24.8	2026-02-04 07:10:27.43+00	t
15682	25.05	2026-02-04 07:10:42.563+00	t
15687	24.775	2026-02-04 07:10:57.741+00	t
15692	25.025	2026-02-04 07:11:12.871+00	t
15696	25.025	2026-02-04 07:11:24.967+00	t
15701	25.05	2026-02-04 07:11:40.099+00	t
15706	24.775	2026-02-04 07:11:55.277+00	t
15711	25.025	2026-02-04 07:12:10.409+00	t
15715	24.775	2026-02-04 07:12:22.505+00	t
15720	25.025	2026-02-04 07:12:37.634+00	t
15725	25.025	2026-02-04 07:12:52.814+00	t
15730	25.025	2026-02-04 07:13:07.946+00	t
15734	25.025	2026-02-04 07:13:20.041+00	t
15739	25.025	2026-02-04 07:13:35.219+00	t
15744	25.025	2026-02-04 07:13:50.35+00	t
15749	25.025	2026-02-04 07:14:05.434+00	t
15758	25.025	2026-02-04 07:14:32.708+00	t
15763	25.025	2026-02-04 07:14:47.838+00	t
15768	25.025	2026-02-04 07:15:02.97+00	t
15773	25.025	2026-02-04 07:15:18.101+00	t
15777	25.025	2026-02-04 07:15:30.243+00	t
15782	25.025	2026-02-04 07:15:45.374+00	t
15787	25.0	2026-02-04 07:16:00.506+00	t
15792	24.5	2026-02-04 07:16:15.638+00	t
15796	25.0	2026-02-04 07:16:27.732+00	t
15801	25.0	2026-02-04 07:16:42.864+00	t
15806	25.0	2026-02-04 07:16:57.994+00	t
15811	24.5	2026-02-04 07:17:13.125+00	t
15815	25.0	2026-02-04 07:17:25.267+00	t
15820	25.0	2026-02-04 07:17:40.398+00	t
15825	25.0	2026-02-04 07:17:55.53+00	t
15830	24.5	2026-02-04 07:18:10.659+00	t
15834	24.5	2026-02-04 07:18:22.803+00	t
15839	24.5	2026-02-04 07:18:37.888+00	t
15844	24.5	2026-02-04 07:18:53.019+00	t
15849	24.5	2026-02-04 07:19:08.148+00	t
15853	25.0	2026-02-04 07:19:20.291+00	t
15858	25.0	2026-02-04 07:19:35.422+00	t
15863	24.975	2026-02-04 07:19:50.606+00	t
15868	24.975	2026-02-04 07:20:05.645+00	t
15877	24.975	2026-02-04 07:20:32.876+00	t
15882	25.0	2026-02-04 07:20:48.009+00	t
15887	24.5	2026-02-04 07:21:03.093+00	t
15892	24.475	2026-02-04 07:21:18.179+00	t
15896	24.975	2026-02-04 07:21:30.28+00	t
15901	24.975	2026-02-04 07:21:45.414+00	t
15906	24.975	2026-02-04 07:22:00.503+00	t
15911	24.475	2026-02-04 07:22:15.543+00	t
15915	24.975	2026-02-04 07:22:27.593+00	t
15920	24.975	2026-02-04 07:22:42.729+00	t
15925	24.975	2026-02-04 07:22:57.819+00	t
15930	24.475	2026-02-04 07:23:12.858+00	t
15934	24.975	2026-02-04 07:23:24.909+00	t
15939	24.975	2026-02-04 07:23:39.997+00	t
15944	24.975	2026-02-04 07:23:55.037+00	t
15949	24.975	2026-02-04 07:24:10.125+00	t
15953	24.475	2026-02-04 07:24:22.178+00	t
15958	24.975	2026-02-04 07:24:37.218+00	t
15963	24.975	2026-02-04 07:24:52.307+00	t
15968	24.975	2026-02-04 07:25:07.346+00	t
15977	24.975	2026-02-04 07:25:34.485+00	t
15982	24.975	2026-02-04 07:25:49.525+00	t
15987	24.975	2026-02-04 07:26:04.66+00	t
15996	24.975	2026-02-04 07:26:31.944+00	t
16001	24.975	2026-02-04 07:26:47.079+00	t
16006	24.975	2026-02-04 07:27:02.262+00	t
16011	24.975	2026-02-04 07:27:17.398+00	t
16015	24.975	2026-02-04 07:27:29.545+00	t
16020	24.475	2026-02-04 07:27:44.683+00	t
16025	24.475	2026-02-04 07:27:59.722+00	t
16030	24.95	2026-02-04 07:28:14.811+00	t
16034	24.975	2026-02-04 07:28:26.883+00	t
16039	24.975	2026-02-04 07:28:41.972+00	t
16044	24.475	2026-02-04 07:28:57.106+00	t
16049	24.95	2026-02-04 07:29:12.144+00	t
16053	24.975	2026-02-04 07:29:24.29+00	t
16058	24.45	2026-02-04 07:29:39.424+00	t
16063	24.975	2026-02-04 07:29:54.556+00	t
16068	24.475	2026-02-04 07:30:09.74+00	t
16072	24.95	2026-02-04 07:30:21.836+00	t
16077	24.95	2026-02-04 07:30:36.967+00	t
16082	24.95	2026-02-04 07:30:52.048+00	t
16087	24.45	2026-02-04 07:31:07.18+00	t
16096	24.45	2026-02-04 07:31:34.405+00	t
16101	24.95	2026-02-04 07:31:49.538+00	t
16106	24.95	2026-02-04 07:32:04.673+00	t
16111	24.95	2026-02-04 07:32:19.802+00	t
16115	24.45	2026-02-04 07:32:31.947+00	t
16120	24.95	2026-02-04 07:32:47.033+00	t
16125	24.95	2026-02-04 07:33:02.122+00	t
16130	24.95	2026-02-04 07:33:17.205+00	t
16134	24.45	2026-02-04 07:33:29.302+00	t
16139	24.45	2026-02-04 07:33:44.484+00	t
16144	24.95	2026-02-04 07:33:59.668+00	t
16149	24.95	2026-02-04 07:34:14.755+00	t
16153	24.95	2026-02-04 07:34:26.85+00	t
16158	24.45	2026-02-04 07:34:41.986+00	t
16163	24.95	2026-02-04 07:34:57.026+00	t
16168	24.95	2026-02-04 07:35:12.114+00	t
16172	24.95	2026-02-04 07:35:24.167+00	t
16177	24.95	2026-02-04 07:35:39.207+00	t
16182	24.95	2026-02-04 07:35:54.294+00	t
16187	24.7	2026-02-04 07:36:09.431+00	t
16196	24.95	2026-02-04 07:36:36.616+00	t
16201	24.95	2026-02-04 07:36:51.704+00	t
16206	24.95	2026-02-04 07:37:06.745+00	t
16215	24.95	2026-02-04 07:37:33.884+00	t
16220	24.95	2026-02-04 07:37:49.066+00	t
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: ypg_db_dev; Owner: -
--

INSERT INTO ypg_db_dev.users (user_id, user_name, role, card_uid) VALUES
-- (0, '안태리', 'NURSE', 'CARD000000'),
(1, '박세은', 'NURSE', 'CARD000001'),
(2, '손지원', 'HEAD_NURSE', 'CARD000002'),
(3, '문지영_막내_간호사', 'NURSE', 'ai_newbie');


--
-- Name: fridge_responsibility_responsibility_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.fridge_responsibility_responsibility_id_seq', 19, true);


--
-- Name: inbound_history_instance_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.inbound_history_instance_id_seq', 121, true);


--
-- Name: inventory_check_check_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.inventory_check_check_id_seq', 22, true);


--
-- Name: item_master_item_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.item_master_item_id_seq', 13, true);


--
-- Name: policy_log_policy_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.policy_log_policy_id_seq', 14, true);


--
-- Name: temperature_event_action_action_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.temperature_event_action_action_id_seq', 37, true);


--
-- Name: temperature_event_event_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.temperature_event_event_id_seq', 61, true);


--
-- Name: temperature_log_temp_log_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.temperature_log_temp_log_id_seq', 16224, true);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: ypg_db_dev; Owner: -
--

SELECT pg_catalog.setval('ypg_db_dev.users_user_id_seq', 3, true);


--
-- Name: fridge_responsibility pk_fridge_responsibility; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.fridge_responsibility
    ADD CONSTRAINT pk_fridge_responsibility PRIMARY KEY (responsibility_id);


--
-- Name: inbound_history pk_inbound_history; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inbound_history
    ADD CONSTRAINT pk_inbound_history PRIMARY KEY (instance_id);


--
-- Name: inventory pk_inventory; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory
    ADD CONSTRAINT pk_inventory PRIMARY KEY (instance_id);


--
-- Name: inventory_check pk_inventory_check; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory_check
    ADD CONSTRAINT pk_inventory_check PRIMARY KEY (check_id);


--
-- Name: inventory_check_line pk_inventory_check_line; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory_check_line
    ADD CONSTRAINT pk_inventory_check_line PRIMARY KEY (check_id, item_id);


--
-- Name: item_master pk_item_master; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.item_master
    ADD CONSTRAINT pk_item_master PRIMARY KEY (item_id);


--
-- Name: outbound_history pk_outbound_history; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.outbound_history
    ADD CONSTRAINT pk_outbound_history PRIMARY KEY (instance_id);


--
-- Name: policy_log pk_policy_log; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.policy_log
    ADD CONSTRAINT pk_policy_log PRIMARY KEY (policy_id);


--
-- Name: sessions pk_sessions; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.sessions
    ADD CONSTRAINT pk_sessions PRIMARY KEY (session_id);


--
-- Name: temperature_event pk_temperature_event; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event
    ADD CONSTRAINT pk_temperature_event PRIMARY KEY (event_id);


--
-- Name: temperature_event_action pk_temperature_event_action; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event_action
    ADD CONSTRAINT pk_temperature_event_action PRIMARY KEY (action_id);


--
-- Name: temperature_log pk_temperature_log; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_log
    ADD CONSTRAINT pk_temperature_log PRIMARY KEY (temp_log_id);


--
-- Name: users pk_users; Type: CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.users
    ADD CONSTRAINT pk_users PRIMARY KEY (user_id);


--
-- Name: idx_check_line_item_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_check_line_item_id ON ypg_db_dev.inventory_check_line USING btree (item_id);


--
-- Name: idx_inbound_barcode; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_inbound_barcode ON ypg_db_dev.inbound_history USING btree (barcode_id);


--
-- Name: idx_inbound_item_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_inbound_item_id ON ypg_db_dev.inbound_history USING btree (item_id);


--
-- Name: idx_inbound_session_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_inbound_session_id ON ypg_db_dev.inbound_history USING btree (session_id);


--
-- Name: idx_inv_check_session_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_inv_check_session_id ON ypg_db_dev.inventory_check USING btree (session_id);


--
-- Name: idx_inv_check_user_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_inv_check_user_id ON ypg_db_dev.inventory_check USING btree (user_id);


--
-- Name: idx_inventory_item_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_inventory_item_id ON ypg_db_dev.inventory USING btree (item_id);


--
-- Name: idx_outbound_barcode; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_outbound_barcode ON ypg_db_dev.outbound_history USING btree (barcode_id, created_at);


--
-- Name: idx_outbound_item_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_outbound_item_id ON ypg_db_dev.outbound_history USING btree (item_id);


--
-- Name: idx_outbound_session_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_outbound_session_id ON ypg_db_dev.outbound_history USING btree (session_id);


--
-- Name: idx_policy_created_by; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_policy_created_by ON ypg_db_dev.policy_log USING btree (created_by);


--
-- Name: idx_responsibility_check_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_responsibility_check_id ON ypg_db_dev.fridge_responsibility USING btree (check_id);


--
-- Name: idx_responsibility_user_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_responsibility_user_id ON ypg_db_dev.fridge_responsibility USING btree (user_id);


--
-- Name: idx_sessions_user_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_sessions_user_id ON ypg_db_dev.sessions USING btree (user_id);


--
-- Name: idx_temp_action_event_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_temp_action_event_id ON ypg_db_dev.temperature_event_action USING btree (event_id);


--
-- Name: idx_temp_action_session_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_temp_action_session_id ON ypg_db_dev.temperature_event_action USING btree (session_id);


--
-- Name: idx_temp_action_user_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_temp_action_user_id ON ypg_db_dev.temperature_event_action USING btree (user_id);


--
-- Name: idx_temp_event_end_log_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_temp_event_end_log_id ON ypg_db_dev.temperature_event USING btree (end_log_id);


--
-- Name: idx_temp_event_start_log_id; Type: INDEX; Schema: ypg_db_dev; Owner: -
--

CREATE INDEX idx_temp_event_start_log_id ON ypg_db_dev.temperature_event USING btree (start_log_id);


--
-- Name: inventory_check_line fk_check_line_check; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory_check_line
    ADD CONSTRAINT fk_check_line_check FOREIGN KEY (check_id) REFERENCES ypg_db_dev.inventory_check(check_id);


--
-- Name: inventory_check_line fk_check_line_item; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory_check_line
    ADD CONSTRAINT fk_check_line_item FOREIGN KEY (item_id) REFERENCES ypg_db_dev.item_master(item_id);


--
-- Name: inbound_history fk_inbound_item; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inbound_history
    ADD CONSTRAINT fk_inbound_item FOREIGN KEY (item_id) REFERENCES ypg_db_dev.item_master(item_id);


--
-- Name: inbound_history fk_inbound_session; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inbound_history
    ADD CONSTRAINT fk_inbound_session FOREIGN KEY (session_id) REFERENCES ypg_db_dev.sessions(session_id);


--
-- Name: inventory_check fk_inv_check_session; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory_check
    ADD CONSTRAINT fk_inv_check_session FOREIGN KEY (session_id) REFERENCES ypg_db_dev.sessions(session_id);


--
-- Name: inventory_check fk_inv_check_user; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory_check
    ADD CONSTRAINT fk_inv_check_user FOREIGN KEY (user_id) REFERENCES ypg_db_dev.users(user_id);


--
-- Name: inventory fk_inventory_instance; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory
    ADD CONSTRAINT fk_inventory_instance FOREIGN KEY (instance_id) REFERENCES ypg_db_dev.inbound_history(instance_id);


--
-- Name: inventory fk_inventory_item; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.inventory
    ADD CONSTRAINT fk_inventory_item FOREIGN KEY (item_id) REFERENCES ypg_db_dev.item_master(item_id);


--
-- Name: outbound_history fk_outbound_instance; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.outbound_history
    ADD CONSTRAINT fk_outbound_instance FOREIGN KEY (instance_id) REFERENCES ypg_db_dev.inbound_history(instance_id);


--
-- Name: outbound_history fk_outbound_item; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.outbound_history
    ADD CONSTRAINT fk_outbound_item FOREIGN KEY (item_id) REFERENCES ypg_db_dev.item_master(item_id);


--
-- Name: outbound_history fk_outbound_session; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.outbound_history
    ADD CONSTRAINT fk_outbound_session FOREIGN KEY (session_id) REFERENCES ypg_db_dev.sessions(session_id);


--
-- Name: policy_log fk_policy_created_by; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.policy_log
    ADD CONSTRAINT fk_policy_created_by FOREIGN KEY (created_by) REFERENCES ypg_db_dev.users(user_id);


--
-- Name: fridge_responsibility fk_responsibility_check; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.fridge_responsibility
    ADD CONSTRAINT fk_responsibility_check FOREIGN KEY (check_id) REFERENCES ypg_db_dev.inventory_check(check_id);


--
-- Name: fridge_responsibility fk_responsibility_user; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.fridge_responsibility
    ADD CONSTRAINT fk_responsibility_user FOREIGN KEY (user_id) REFERENCES ypg_db_dev.users(user_id);


--
-- Name: sessions fk_sessions_user; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.sessions
    ADD CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES ypg_db_dev.users(user_id);


--
-- Name: temperature_event_action fk_temp_action_event; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event_action
    ADD CONSTRAINT fk_temp_action_event FOREIGN KEY (event_id) REFERENCES ypg_db_dev.temperature_event(event_id);


--
-- Name: temperature_event_action fk_temp_action_session; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event_action
    ADD CONSTRAINT fk_temp_action_session FOREIGN KEY (session_id) REFERENCES ypg_db_dev.sessions(session_id);


--
-- Name: temperature_event_action fk_temp_action_user; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event_action
    ADD CONSTRAINT fk_temp_action_user FOREIGN KEY (user_id) REFERENCES ypg_db_dev.users(user_id);


--
-- Name: temperature_event fk_temp_event_end_log; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event
    ADD CONSTRAINT fk_temp_event_end_log FOREIGN KEY (end_log_id) REFERENCES ypg_db_dev.temperature_log(temp_log_id);


--
-- Name: temperature_event fk_temp_event_start_log; Type: FK CONSTRAINT; Schema: ypg_db_dev; Owner: -
--

ALTER TABLE ONLY ypg_db_dev.temperature_event
    ADD CONSTRAINT fk_temp_event_start_log FOREIGN KEY (start_log_id) REFERENCES ypg_db_dev.temperature_log(temp_log_id);


--
-- PostgreSQL database dump complete
--

